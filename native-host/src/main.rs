//! Single-request Native Messaging adapter. The only destination is Aegis on this machine.
use serde_json::{json, Value};
use std::io::{self, Read, Write};
use std::net::{Ipv4Addr, SocketAddr, TcpStream};
use std::time::Duration;

const LIMIT: usize = 1024 * 1024;
fn invalid() -> io::Error {
    io::Error::from(io::ErrorKind::InvalidData)
}

fn read_message(mut input: impl Read) -> io::Result<Value> {
    let mut len = [0; 4];
    input.read_exact(&mut len)?;
    let n = u32::from_ne_bytes(len) as usize;
    if n == 0 || n > 65536 {
        return Err(invalid());
    }
    let mut data = vec![0; n];
    input.read_exact(&mut data)?;
    Ok(serde_json::from_slice(&data)?)
}

fn write_message(mut out: impl Write, message: &Value) -> io::Result<()> {
    let bytes = serde_json::to_vec(message)?;
    if bytes.len() >= LIMIT {
        return Err(invalid());
    }
    out.write_all(&(bytes.len() as u32).to_ne_bytes())?;
    out.write_all(&bytes)?;
    out.flush()
}

fn request(msg: &Value) -> io::Result<String> {
    let path = msg["path"].as_str().ok_or_else(invalid)?;
    let token = msg["token"].as_str().ok_or_else(invalid)?;
    let body = msg["body"].as_str().unwrap_or_default();
    if !path.bytes().all(|c| c.is_ascii_graphic())
        || !token.bytes().all(|c| c.is_ascii_hexdigit())
        || token.len() > 128
    {
        return Err(invalid());
    }
    let method = match path {
        "/health" | "/cards" => "GET",
        p if p.starts_with("/search?q=") || p.starts_with("/match?host=") => "GET",
        "/save" | "/save-card" | "/save-subscription" => "POST",
        _ => return Err(invalid()),
    };
    if (method == "GET") != body.is_empty() {
        return Err(invalid());
    }
    Ok(format!("{method} {path} HTTP/1.1\r\nHost: 127.0.0.1:41937\r\nConnection: close\r\nContent-Type: application/json\r\nX-Aegis-Token: {token}\r\nContent-Length: {}\r\n\r\n{body}",body.len()))
}

fn forward(msg: Value) -> io::Result<Value> {
    if msg["probe"] == true {
        return Ok(json!({"protocol":1}));
    }
    let req = request(&msg)?;
    let addr = SocketAddr::from((Ipv4Addr::LOCALHOST, 41937));
    let Ok(mut conn) = TcpStream::connect_timeout(&addr, Duration::from_secs(2)) else {
        return Ok(json!({"status":0,"data":{}}));
    };
    conn.set_read_timeout(Some(Duration::from_secs(18)))?;
    conn.set_write_timeout(Some(Duration::from_secs(2)))?;
    conn.write_all(req.as_bytes())?;
    let mut bytes = Vec::new();
    conn.take(LIMIT as u64).read_to_end(&mut bytes)?;
    if bytes.len() >= LIMIT - 128 {
        return Ok(json!({"status":413,"data":{}}));
    }
    let text = std::str::from_utf8(&bytes).map_err(|_| invalid())?;
    let (headers, body) = text.split_once("\r\n\r\n").ok_or_else(invalid)?;
    let status = headers
        .split_whitespace()
        .nth(1)
        .and_then(|s| s.parse::<u16>().ok())
        .ok_or_else(invalid)?;
    let data: Value = serde_json::from_str(body)?;
    Ok(json!({"status":status,"data":data}))
}

fn main() -> io::Result<()> {
    let reply = read_message(io::stdin().lock())
        .and_then(forward)
        .unwrap_or_else(|_| json!({"status":502,"data":{}}));
    write_message(io::stdout().lock(), &reply)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn frame_roundtrip() {
        let msg = json!({"path":"/health","token":"123a"});
        let mut data = vec![];
        write_message(&mut data, &msg).unwrap();
        assert_eq!(read_message(data.as_slice()).unwrap(), msg);
        assert!(read_message(&data[..data.len() - 1]).is_err());
        assert!(read_message(&u32::MAX.to_ne_bytes()[..]).is_err());
    }
    #[test]
    fn routes_are_fixed() {
        assert!(request(&json!({"path":"/health","token":""}))
            .unwrap()
            .starts_with("GET /health "));
        assert!(request(&json!({"path":"/save","token":"aaa","body":"{}"}))
            .unwrap()
            .starts_with("POST /save "));
        assert!(request(&json!({"path":"/other","token":""})).is_err());
    }
}
