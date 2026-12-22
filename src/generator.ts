export function generatePassword(length = 20) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=';
  const limit = 256 - 256 % chars.length;
  let password = '';
  while (password.length < length) {
    const random = crypto.getRandomValues(new Uint8Array(32));
    for (const value of random) {
      if (value < limit) password += chars[value % chars.length];
      if (password.length === length) break;
    }
  }
  return password;
}
