// Dibuja en un lienzo un contorno en el formato de letras de three.js (primero el destino, luego los tiradores).
export function trazar(x,o,X,Y){const a=o.split(' ');for(let i=0;i<a.length;){const n=a[i++];
 if(n==='m')x.moveTo(X(+a[i++]),Y(+a[i++]));else if(n==='l')x.lineTo(X(+a[i++]),Y(+a[i++]));
 else if(n==='q'){const ex=+a[i++],ey=+a[i++],cx=+a[i++],cy=+a[i++];x.quadraticCurveTo(X(cx),Y(cy),X(ex),Y(ey));}
 else if(n==='b'){const ex=+a[i++],ey=+a[i++],c1=+a[i++],c2=+a[i++],c3=+a[i++],c4=+a[i++];x.bezierCurveTo(X(c1),Y(c2),X(c3),Y(c4),X(ex),Y(ey));}}}
