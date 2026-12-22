import assert from 'node:assert/strict';

export async function checkContrast(button) {
  const check = async state => {
    const result = await button.evaluate(el => {
      const ctx = document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      const layers = [];
      for(let node=el;node;node=node.parentElement) layers.unshift(getComputedStyle(node).backgroundColor);
      function paint(color) {
        ctx.fillStyle = color;
        ctx.fillRect(0,0,1,1);
      }
      function luminance() {
        const [r,g,b] = Array.from(ctx.getImageData(0,0,1,1).data, byte=>{
          const x=byte/255;
          return x<=0.04045 ? x/12.92 : ((x+0.055)/1.055)**2.4;
        });
        return r*0.2126+g*0.7152+b*0.0722;
      }
      paint('white');
      layers.forEach(paint);
      const bg=luminance();
      paint(getComputedStyle(el).color);
      const fg=luminance();
      return {ratio:(Math.max(bg,fg)+0.05)/(Math.min(bg,fg)+0.05),label:el.textContent};
    });
    assert.ok(result.ratio>=4.5,result.label+' '+state+' '+result.ratio);
  };
  await button.page().mouse.move(0,0);
  await check('normal');
  await button.focus();
  await check('focused');
  await button.hover();
  await check('hover');
}
