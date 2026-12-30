(function(){"use strict";/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Bo="attached",Ph="detached",Ot="srgb",os="srgb-linear",ls="linear",_t="srgb",ha="300 es";function Ih(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function cs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Lh(){const i=cs("canvas");return i.style.display="block",i}const zo={};function hs(...i){const e="THREE."+i.shift();console.log(e,...i)}function Go(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function He(...i){i=Go(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function ut(...i){i=Go(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function us(...i){const e=i.join(" ");e in zo||(zo[e]=!0,He(...i))}function Dh(i,e,t){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}const Nh={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3};class xi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const r=n[e];if(r!==void 0){const s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const r=n.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}}const Zt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ho=1234567;const yr=Math.PI/180,Sr=180/Math.PI;function Dn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Zt[i&255]+Zt[i>>8&255]+Zt[i>>16&255]+Zt[i>>24&255]+"-"+Zt[e&255]+Zt[e>>8&255]+"-"+Zt[e>>16&15|64]+Zt[e>>24&255]+"-"+Zt[t&63|128]+Zt[t>>8&255]+"-"+Zt[t>>16&255]+Zt[t>>24&255]+Zt[n&255]+Zt[n>>8&255]+Zt[n>>16&255]+Zt[n>>24&255]).toLowerCase()}function et(i,e,t){return Math.max(e,Math.min(t,i))}function ua(i,e){return(i%e+e)%e}function Fh(i,e,t,n,r){return n+(i-e)*(r-n)/(t-e)}function Uh(i,e,t){return i!==e?(t-i)/(e-i):0}function Mr(i,e,t){return(1-t)*i+t*e}function Oh(i,e,t,n){return Mr(i,e,1-Math.exp(-t*n))}function kh(i,e=1){return e-Math.abs(ua(i,e*2)-e)}function Bh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function zh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Gh(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Hh(i,e){return i+Math.random()*(e-i)}function Vh(i){return i*(.5-Math.random())}function Wh(i){i!==void 0&&(Ho=i);let e=Ho+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Xh(i){return i*yr}function qh(i){return i*Sr}function Yh(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Kh(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Vo(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Zh(i,e,t,n,r){const s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+n)/2),h=a((e+n)/2),u=s((e-n)/2),d=a((e-n)/2),f=s((n-e)/2),p=a((n-e)/2);switch(r){case"XYX":i.set(o*h,l*u,l*d,o*c);break;case"YZY":i.set(l*d,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*d,o*h,o*c);break;case"XZX":i.set(o*h,l*p,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*p,o*c);break;case"ZYZ":i.set(l*p,l*f,o*h,o*c);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function ds(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function da(i,e){if(e.constructor===Float32Array)return i;const t=ds(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function fa(i,e){if(e.constructor===Float32Array)return i;const t=ds(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const wn={DEG2RAD:yr,RAD2DEG:Sr,generateUUID:Dn,clamp:et,euclideanModulo:ua,mapLinear:Fh,inverseLerp:Uh,lerp:Mr,damp:Oh,pingpong:kh,smoothstep:Bh,smootherstep:zh,randInt:Gh,randFloat:Hh,randFloatSpread:Vh,seededRandom:Wh,degToRad:Xh,radToDeg:qh,isPowerOfTwo:Yh,ceilPowerOfTwo:Kh,floorPowerOfTwo:Vo,setQuaternionFromProperEuler:Zh,normalize:fa,denormalize:da},Do=class Do{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(et(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(et(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*r+e.x,this.y=s*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Do.prototype.isVector2=!0;let se=Do;class vi{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,s,a,o){let l=n[r+0],c=n[r+1],h=n[r+2],u=n[r+3],d=s[a+0],f=s[a+1],p=s[a+2],x=s[a+3];if(u!==x||l!==d||c!==f||h!==p){let m=l*d+c*f+h*p+u*x;m<0&&(d=-d,f=-f,p=-p,x=-x,m=-m);let g=1-o;if(m<.9995){const y=Math.acos(m),v=Math.sin(y);g=Math.sin(g*y)/v,o=Math.sin(o*y)/v,l=l*g+d*o,c=c*g+f*o,h=h*g+p*o,u=u*g+x*o}else{l=l*g+d*o,c=c*g+f*o,h=h*g+p*o,u=u*g+x*o;const y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,s,a){const o=n[r],l=n[r+1],c=n[r+2],h=n[r+3],u=s[a],d=s[a+1],f=s[a+2],p=s[a+3];return e[t]=o*p+h*u+l*f-c*d,e[t+1]=l*p+h*d+c*u-o*f,e[t+2]=c*p+h*f+o*d-l*u,e[t+3]=h*p-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(r/2),u=o(s/2),d=l(n/2),f=l(r/2),p=l(s/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],r=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(a-r)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(r+a)/f,this._z=(s+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(s-c)/f,this._x=(r+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-r)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(et(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,r=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+r*c-s*l,this._y=r*h+a*l+s*o-n*c,this._z=s*h+a*c+n*l-r*o,this._w=a*h-n*o-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,s=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,s=-s,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const No=class No{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Wo.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Wo.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*r,this.y=s[1]*t+s[4]*n+s[7]*r,this.z=s[2]*t+s[5]*n+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*r+s[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,r=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*r-o*n),h=2*(o*t-s*r),u=2*(s*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-s*u,this.z=r+l*u+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*r,this.y=s[1]*t+s[5]*n+s[9]*r,this.z=s[2]*t+s[6]*n+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(et(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,r=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=r*l-s*o,this.y=s*a-n*l,this.z=n*o-r*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return pa.copy(this).projectOnVector(e),this.sub(pa)}reflect(e){return this.sub(pa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(et(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};No.prototype.isVector3=!0;let D=No;const pa=new D,Wo=new vi,Fo=class Fo{constructor(e,t,n,r,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,a,o,l,c)}set(e,t,n,r,s,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=r,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,r=t.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],x=r[0],m=r[3],g=r[6],y=r[1],v=r[4],M=r[7],E=r[2],S=r[5],_=r[8];return s[0]=a*x+o*y+l*E,s[3]=a*m+o*v+l*S,s[6]=a*g+o*M+l*_,s[1]=c*x+h*y+u*E,s[4]=c*m+h*v+u*S,s[7]=c*g+h*M+u*_,s[2]=d*x+f*y+p*E,s[5]=d*m+f*v+p*S,s[8]=d*g+f*M+p*_,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*s*h+n*o*l+r*s*c-r*a*l}invert(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*s,f=c*s-a*l,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return e[0]=u*x,e[1]=(r*c-h*n)*x,e[2]=(o*n-r*a)*x,e[3]=d*x,e[4]=(h*t-r*l)*x,e[5]=(r*s-o*t)*x,e[6]=f*x,e[7]=(n*l-c*t)*x,e[8]=(a*t-n*s)*x,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-r*c,r*l,-r*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return us("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ma.makeScale(e,t)),this}rotate(e){return us("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ma.makeRotation(-e)),this}translate(e,t){return us("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ma.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Fo.prototype.isMatrix3=!0;let Xe=Fo;const ma=new Xe,Xo=new Xe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),qo=new Xe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Jh(){const i={enabled:!0,workingColorSpace:os,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===_t&&(r.r=Hn(r.r),r.g=Hn(r.g),r.b=Hn(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===_t&&(r.r=Ui(r.r),r.g=Ui(r.g),r.b=Ui(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===""?ls:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[os]:{primaries:e,whitePoint:n,transfer:ls,toXYZ:Xo,fromXYZ:qo,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ot},outputColorSpaceConfig:{drawingBufferColorSpace:Ot}},[Ot]:{primaries:e,whitePoint:n,transfer:_t,toXYZ:Xo,fromXYZ:qo,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ot}}}),i}const at=Jh();function Hn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ui(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Oi;class $h{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Oi===void 0&&(Oi=cs("canvas")),Oi.width=e.width,Oi.height=e.height;const r=Oi.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),n=Oi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=cs("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const r=n.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=Hn(s[a]/255)*255;return n.putImageData(r,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Hn(t[n]/255)*255):t[n]=Hn(t[n]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Qh=0;class ga{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Qh++}),this.uuid=Dn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(_a(r[a].image)):s.push(_a(r[a]))}else s=_a(r);n.url=s}return t||(e.images[this.uuid]=n),n}}function _a(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?$h.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}let jh=0;const xa=new D;class Wt extends xi{constructor(e=Wt.DEFAULT_IMAGE,t=Wt.DEFAULT_MAPPING,n=1001,r=1001,s=1006,a=1008,o=1023,l=1009,c=Wt.DEFAULT_ANISOTROPY,h=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:jh++}),this.uuid=Dn(),this.name="",this.source=new ga(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new se(0,0),this.repeat=new se(1,1),this.center=new se(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(xa).x}get height(){return this.source.getSize(xa).y}get depth(){return this.source.getSize(xa).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1e3:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1e3:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Wt.DEFAULT_IMAGE=null,Wt.DEFAULT_MAPPING=300,Wt.DEFAULT_ANISOTROPY=1;const Uo=class Uo{constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,s;const l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],x=l[2],m=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const v=(c+1)/2,M=(f+1)/2,E=(g+1)/2,S=(h+d)/4,_=(u+x)/4,b=(p+m)/4;return v>M&&v>E?v<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(v),r=S/n,s=_/n):M>E?M<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(M),n=S/r,s=b/r):E<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(E),n=_/s,r=b/s),this.set(n,r,s,t),this}let y=Math.sqrt((m-p)*(m-p)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(u-x)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=et(this.x,e.x,t.x),this.y=et(this.y,e.y,t.y),this.z=et(this.z,e.z,t.z),this.w=et(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=et(this.x,e,t),this.y=et(this.y,e,t),this.z=et(this.z,e,t),this.w=et(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(et(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Uo.prototype.isVector4=!0;let ft=Uo;class eu extends xi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ft(0,0,e,t),this.scissorTest=!1,this.viewport=new ft(0,0,e,t),this.textures=[];const r=n.count;for(let s=0;s<r;s++)this.textures[s]=new Wt({width:e,height:t,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const r=Object.assign({},e.textures[t].image);this.textures[t].source=new ga(r)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Nn extends eu{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Yo extends Wt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class tu extends Wt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const oa=class oa{constructor(e,t,n,r,s,a,o,l,c,h,u,d,f,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,a,o,l,c,h,u,d,f,p,x,m)}set(e,t,n,r,s,a,o,l,c,h,u,d,f,p,x,m){const g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=s,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new oa().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,r=1/ki.setFromMatrixColumn(e,0).length(),s=1/ki.setFromMatrixColumn(e,1).length(),a=1/ki.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,r=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(r),c=Math.sin(r),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){const d=a*h,f=a*u,p=o*h,x=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+p*c,t[5]=d-x*c,t[9]=-o*l,t[2]=x-d*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*h,f=l*u,p=c*h,x=c*u;t[0]=d+x*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-p,t[6]=x+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*h,f=l*u,p=c*h,x=c*u;t[0]=d-x*o,t[4]=-a*u,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*h,t[9]=x-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*h,f=a*u,p=o*h,x=o*u;t[0]=l*h,t[4]=p*c-f,t[8]=d*c+x,t[1]=l*u,t[5]=x*c+d,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,f=a*c,p=o*l,x=o*c;t[0]=l*h,t[4]=x-d*u,t[8]=p*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+p,t[10]=d-x*u}else if(e.order==="XZY"){const d=a*l,f=a*c,p=o*l,x=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+x,t[5]=a*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=o*h,t[10]=x*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(nu,e,iu)}lookAt(e,t,n){const r=this.elements;return fn.subVectors(e,t),fn.lengthSq()===0&&(fn.z=1),fn.normalize(),ri.crossVectors(n,fn),ri.lengthSq()===0&&(Math.abs(n.z)===1?fn.x+=1e-4:fn.z+=1e-4,fn.normalize(),ri.crossVectors(n,fn)),ri.normalize(),fs.crossVectors(fn,ri),r[0]=ri.x,r[4]=fs.x,r[8]=fn.x,r[1]=ri.y,r[5]=fs.y,r[9]=fn.y,r[2]=ri.z,r[6]=fs.z,r[10]=fn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,r=t.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],x=n[6],m=n[10],g=n[14],y=n[3],v=n[7],M=n[11],E=n[15],S=r[0],_=r[4],b=r[8],R=r[12],A=r[1],C=r[5],L=r[9],B=r[13],I=r[2],U=r[6],k=r[10],z=r[14],K=r[3],G=r[7],H=r[11],Z=r[15];return s[0]=a*S+o*A+l*I+c*K,s[4]=a*_+o*C+l*U+c*G,s[8]=a*b+o*L+l*k+c*H,s[12]=a*R+o*B+l*z+c*Z,s[1]=h*S+u*A+d*I+f*K,s[5]=h*_+u*C+d*U+f*G,s[9]=h*b+u*L+d*k+f*H,s[13]=h*R+u*B+d*z+f*Z,s[2]=p*S+x*A+m*I+g*K,s[6]=p*_+x*C+m*U+g*G,s[10]=p*b+x*L+m*k+g*H,s[14]=p*R+x*B+m*z+g*Z,s[3]=y*S+v*A+M*I+E*K,s[7]=y*_+v*C+M*U+E*G,s[11]=y*b+v*L+M*k+E*H,s[15]=y*R+v*B+M*z+E*Z,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],r=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],x=e[7],m=e[11],g=e[15],y=l*f-c*d,v=o*f-c*u,M=o*d-l*u,E=a*f-c*h,S=a*d-l*h,_=a*u-o*h;return t*(x*y-m*v+g*M)-n*(p*y-m*E+g*S)+r*(p*v-x*E+g*_)-s*(p*M-x*S+m*_)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],r=e[8],s=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(s*h-o*l)+r*(s*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],x=e[13],m=e[14],g=e[15],y=t*o-n*a,v=t*l-r*a,M=t*c-s*a,E=n*l-r*o,S=n*c-s*o,_=r*c-s*l,b=h*x-u*p,R=h*m-d*p,A=h*g-f*p,C=u*m-d*x,L=u*g-f*x,B=d*g-f*m,I=y*B-v*L+M*C+E*A-S*R+_*b;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const U=1/I;return e[0]=(o*B-l*L+c*C)*U,e[1]=(r*L-n*B-s*C)*U,e[2]=(x*_-m*S+g*E)*U,e[3]=(d*S-u*_-f*E)*U,e[4]=(l*A-a*B-c*R)*U,e[5]=(t*B-r*A+s*R)*U,e[6]=(m*M-p*_-g*v)*U,e[7]=(h*_-d*M+f*v)*U,e[8]=(a*L-o*A+c*b)*U,e[9]=(n*A-t*L-s*b)*U,e[10]=(p*S-x*M+g*y)*U,e[11]=(u*M-h*S-f*y)*U,e[12]=(o*R-a*C-l*b)*U,e[13]=(t*C-n*R+r*b)*U,e[14]=(x*v-p*E-m*y)*U,e[15]=(h*E-u*v+d*y)*U,this}scale(e){const t=this.elements,n=e.x,r=e.y,s=e.z;return t[0]*=n,t[4]*=r,t[8]*=s,t[1]*=n,t[5]*=r,t[9]*=s,t[2]*=n,t[6]*=r,t[10]*=s,t[3]*=n,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),r=Math.sin(t),s=1-n,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+n,c*o-r*l,c*l+r*o,0,c*o+r*l,h*o+n,h*l-r*a,0,c*l-r*o,h*l+r*a,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,s,a){return this.set(1,n,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){const r=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,u=o+o,d=s*c,f=s*h,p=s*u,x=a*h,m=a*u,g=o*u,y=l*c,v=l*h,M=l*u,E=n.x,S=n.y,_=n.z;return r[0]=(1-(x+g))*E,r[1]=(f+M)*E,r[2]=(p-v)*E,r[3]=0,r[4]=(f-M)*S,r[5]=(1-(d+g))*S,r[6]=(m+y)*S,r[7]=0,r[8]=(p+v)*_,r[9]=(m-y)*_,r[10]=(1-(d+x))*_,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){const r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];const s=this.determinantAffine();if(s===0)return n.set(1,1,1),t.identity(),this;let a=ki.set(r[0],r[1],r[2]).length();const o=ki.set(r[4],r[5],r[6]).length(),l=ki.set(r[8],r[9],r[10]).length();s<0&&(a=-a),Tn.copy(this);const c=1/a,h=1/o,u=1/l;return Tn.elements[0]*=c,Tn.elements[1]*=c,Tn.elements[2]*=c,Tn.elements[4]*=h,Tn.elements[5]*=h,Tn.elements[6]*=h,Tn.elements[8]*=u,Tn.elements[9]*=u,Tn.elements[10]*=u,t.setFromRotationMatrix(Tn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,r,s,a,o=2e3,l=!1){const c=this.elements,h=2*s/(t-e),u=2*s/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r);let p,x;if(l)p=s/(a-s),x=a*s/(a-s);else if(o===2e3)p=-(a+s)/(a-s),x=-2*a*s/(a-s);else if(o===2001)p=-a/(a-s),x=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,s,a,o=2e3,l=!1){const c=this.elements,h=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r);let p,x;if(l)p=1/(a-s),x=a/(a-s);else if(o===2e3)p=-2/(a-s),x=-(a+s)/(a-s);else if(o===2001)p=-1/(a-s),x=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};oa.prototype.isMatrix4=!0;let qe=oa;const ki=new D,Tn=new qe,nu=new D(0,0,0),iu=new D(1,1,1),ri=new D,fs=new D,fn=new D,Ko=new qe,Zo=new vi;class En{constructor(e=0,t=0,n=0,r=En.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const r=e.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],h=r[9],u=r[2],d=r[6],f=r[10];switch(t){case"XYZ":this._y=Math.asin(et(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-et(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(et(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-et(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(et(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-et(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ko.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ko,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Zo.setFromEuler(this),this.setFromQuaternion(Zo,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}En.DEFAULT_ORDER="XYZ";class Jo{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let ru=0;const $o=new D,Bi=new vi,Vn=new qe,ps=new D,br=new D,su=new D,au=new vi,Qo=new D(1,0,0),jo=new D(0,1,0),el=new D(0,0,1),tl={type:"added"},ou={type:"removed"},zi={type:"childadded",child:null},va={type:"childremoved",child:null};class Pt extends xi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ru++}),this.uuid=Dn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Pt.DEFAULT_UP.clone();const e=new D,t=new En,n=new vi,r=new D(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new qe},normalMatrix:{value:new Xe}}),this.matrix=new qe,this.matrixWorld=new qe,this.matrixAutoUpdate=Pt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Jo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Bi.setFromAxisAngle(e,t),this.quaternion.multiply(Bi),this}rotateOnWorldAxis(e,t){return Bi.setFromAxisAngle(e,t),this.quaternion.premultiply(Bi),this}rotateX(e){return this.rotateOnAxis(Qo,e)}rotateY(e){return this.rotateOnAxis(jo,e)}rotateZ(e){return this.rotateOnAxis(el,e)}translateOnAxis(e,t){return $o.copy(e).applyQuaternion(this.quaternion),this.position.add($o.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Qo,e)}translateY(e){return this.translateOnAxis(jo,e)}translateZ(e){return this.translateOnAxis(el,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ps.copy(e):ps.set(e,t,n);const r=this.parent;this.updateWorldMatrix(!0,!1),br.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(br,ps,this.up):Vn.lookAt(ps,br,this.up),this.quaternion.setFromRotationMatrix(Vn),r&&(Vn.extractRotation(r.matrixWorld),Bi.setFromRotationMatrix(Vn),this.quaternion.premultiply(Bi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ut("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(tl),zi.child=e,this.dispatchEvent(zi),zi.child=null):ut("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ou),va.child=e,this.dispatchEvent(va),va.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(tl),zi.child=e,this.dispatchEvent(zi),zi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(br,e,su),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(br,au,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,r=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*n-s[8]*r,s[13]+=n-s[1]*t-s[5]*n-s[9]*r,s[14]+=r-s[2]*t-s[6]*n-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];s(e.shapes,u)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(s(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=r,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const r=e.children[n];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Pt.DEFAULT_UP=new D(0,1,0),Pt.DEFAULT_MATRIX_AUTO_UPDATE=!0,Pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Jt extends Pt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const lu={type:"move"};class ya{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Jt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Jt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Jt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const x of e.hand.values()){const m=t.getJointPose(x,n),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lu)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Jt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const nl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},si={h:0,s:0,l:0},ms={h:0,s:0,l:0};function Sa(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Be{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ot){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,at.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=at.workingColorSpace){return this.r=e,this.g=t,this.b=n,at.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=at.workingColorSpace){if(e=ua(e,1),t=et(t,0,1),n=et(n,0,1),t===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=Sa(a,s,e+1/3),this.g=Sa(a,s,e),this.b=Sa(a,s,e-1/3)}return at.colorSpaceToWorking(this,r),this}setStyle(e,t=Ot){function n(s){s!==void 0&&parseFloat(s)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ot){const n=nl[e.toLowerCase()];return n!==void 0?this.setHex(n,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Hn(e.r),this.g=Hn(e.g),this.b=Hn(e.b),this}copyLinearToSRGB(e){return this.r=Ui(e.r),this.g=Ui(e.g),this.b=Ui(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ot){return at.workingToColorSpace($t.copy(this),e),Math.round(et($t.r*255,0,255))*65536+Math.round(et($t.g*255,0,255))*256+Math.round(et($t.b*255,0,255))}getHexString(e=Ot){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=at.workingColorSpace){at.workingToColorSpace($t.copy(this),t);const n=$t.r,r=$t.g,s=$t.b,a=Math.max(n,r,s),o=Math.min(n,r,s);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(r-s)/u+(r<s?6:0);break;case r:l=(s-n)/u+2;break;case s:l=(n-r)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=at.workingColorSpace){return at.workingToColorSpace($t.copy(this),t),e.r=$t.r,e.g=$t.g,e.b=$t.b,e}getStyle(e=Ot){at.workingToColorSpace($t.copy(this),e);const t=$t.r,n=$t.g,r=$t.b;return e!==Ot?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(e,t,n){return this.getHSL(si),this.setHSL(si.h+e,si.s+t,si.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(si),e.getHSL(ms);const n=Mr(si.h,ms.h,t),r=Mr(si.s,ms.s,t),s=Mr(si.l,ms.l,t);return this.setHSL(n,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*r,this.g=s[1]*t+s[4]*n+s[7]*r,this.b=s[2]*t+s[5]*n+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const $t=new Be;Be.NAMES=nl;class Ma{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Be(e),this.density=t}clone(){return new Ma(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class cu extends Pt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new En,this.environmentIntensity=1,this.environmentRotation=new En,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const An=new D,Wn=new D,ba=new D,Xn=new D,Gi=new D,Hi=new D,il=new D,wa=new D,Ta=new D,Ea=new D,Aa=new ft,Ra=new ft,Ca=new ft;class gn{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),An.subVectors(e,t),r.cross(An);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,n,r,s){An.subVectors(r,t),Wn.subVectors(n,t),ba.subVectors(e,t);const a=An.dot(An),o=An.dot(Wn),l=An.dot(ba),c=Wn.dot(Wn),h=Wn.dot(ba),u=a*c-o*o;if(u===0)return s.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return s.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Xn)===null?!1:Xn.x>=0&&Xn.y>=0&&Xn.x+Xn.y<=1}static getInterpolation(e,t,n,r,s,a,o,l){return this.getBarycoord(e,t,n,r,Xn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Xn.x),l.addScaledVector(a,Xn.y),l.addScaledVector(o,Xn.z),l)}static getInterpolatedAttribute(e,t,n,r,s,a){return Aa.setScalar(0),Ra.setScalar(0),Ca.setScalar(0),Aa.fromBufferAttribute(e,t),Ra.fromBufferAttribute(e,n),Ca.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Aa,s.x),a.addScaledVector(Ra,s.y),a.addScaledVector(Ca,s.z),a}static isFrontFacing(e,t,n,r){return An.subVectors(n,t),Wn.subVectors(e,t),An.cross(Wn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return An.subVectors(this.c,this.b),Wn.subVectors(this.a,this.b),An.cross(Wn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return gn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return gn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,r,s){return gn.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}containsPoint(e){return gn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return gn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,r=this.b,s=this.c;let a,o;Gi.subVectors(r,n),Hi.subVectors(s,n),wa.subVectors(e,n);const l=Gi.dot(wa),c=Hi.dot(wa);if(l<=0&&c<=0)return t.copy(n);Ta.subVectors(e,r);const h=Gi.dot(Ta),u=Hi.dot(Ta);if(h>=0&&u<=h)return t.copy(r);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(Gi,a);Ea.subVectors(e,s);const f=Gi.dot(Ea),p=Hi.dot(Ea);if(p>=0&&f<=p)return t.copy(s);const x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Hi,o);const m=h*p-f*u;if(m<=0&&u-h>=0&&f-p>=0)return il.subVectors(s,r),o=(u-h)/(u-h+(f-p)),t.copy(r).addScaledVector(il,o);const g=1/(m+x+d);return a=x*g,o=d*g,t.copy(n).addScaledVector(Gi,a).addScaledVector(Hi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class qn{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Rn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Rn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Rn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Rn):Rn.fromBufferAttribute(s,a),Rn.applyMatrix4(e.matrixWorld),this.expandByPoint(Rn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),gs.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),gs.copy(n.boundingBox)),gs.applyMatrix4(e.matrixWorld),this.union(gs)}const r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Rn),Rn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(wr),_s.subVectors(this.max,wr),Vi.subVectors(e.a,wr),Wi.subVectors(e.b,wr),Xi.subVectors(e.c,wr),ai.subVectors(Wi,Vi),oi.subVectors(Xi,Wi),yi.subVectors(Vi,Xi);let t=[0,-ai.z,ai.y,0,-oi.z,oi.y,0,-yi.z,yi.y,ai.z,0,-ai.x,oi.z,0,-oi.x,yi.z,0,-yi.x,-ai.y,ai.x,0,-oi.y,oi.x,0,-yi.y,yi.x,0];return!Pa(t,Vi,Wi,Xi,_s)||(t=[1,0,0,0,1,0,0,0,1],!Pa(t,Vi,Wi,Xi,_s))?!1:(xs.crossVectors(ai,oi),t=[xs.x,xs.y,xs.z],Pa(t,Vi,Wi,Xi,_s))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Rn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Rn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Yn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Yn=[new D,new D,new D,new D,new D,new D,new D,new D],Rn=new D,gs=new qn,Vi=new D,Wi=new D,Xi=new D,ai=new D,oi=new D,yi=new D,wr=new D,_s=new D,xs=new D,Si=new D;function Pa(i,e,t,n,r){for(let s=0,a=i.length-3;s<=a;s+=3){Si.fromArray(i,s);const o=r.x*Math.abs(Si.x)+r.y*Math.abs(Si.y)+r.z*Math.abs(Si.z),l=e.dot(Si),c=t.dot(Si),h=n.dot(Si);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const It=new D,vs=new se;let hu=0;class nn extends xi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=e!==void 0?ds(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)vs.fromBufferAttribute(this,t),vs.applyMatrix3(e),this.setXY(t,vs.x,vs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyMatrix3(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyMatrix4(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyNormalMatrix(e),this.setXYZ(t,It.x,It.y,It.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.transformDirection(e),this.setXYZ(t,It.x,It.y,It.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):da(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):fa(e,this.array)}}class rl extends nn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class sl extends nn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Ye extends nn{constructor(e,t,n){super(new Float32Array(e),t,n)}}const uu=new qn,Tr=new D,Ia=new D;class Cn{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):uu.setFromPoints(e).getCenter(n);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Tr.subVectors(e,this.center);const t=Tr.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),r=(n-this.radius)*.5;this.center.addScaledVector(Tr,r/n),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ia.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Tr.copy(e.center).add(Ia)),this.expandByPoint(Tr.copy(e.center).sub(Ia))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let du=0;const _n=new qe,La=new Pt,qi=new D,pn=new qn,Er=new qn,Gt=new D;class Tt extends xi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:du++}),this.uuid=Dn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ih(e)?sl:rl)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new Xe().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return _n.makeRotationFromQuaternion(e),this.applyMatrix4(_n),this}rotateX(e){return _n.makeRotationX(e),this.applyMatrix4(_n),this}rotateY(e){return _n.makeRotationY(e),this.applyMatrix4(_n),this}rotateZ(e){return _n.makeRotationZ(e),this.applyMatrix4(_n),this}translate(e,t,n){return _n.makeTranslation(e,t,n),this.applyMatrix4(_n),this}scale(e,t,n){return _n.makeScale(e,t,n),this.applyMatrix4(_n),this}lookAt(e){return La.lookAt(e),La.updateMatrix(),this.applyMatrix4(La.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(qi).negate(),this.translate(qi.x,qi.y,qi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let r=0,s=e.length;r<s;r++){const a=e[r];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ye(n,3))}else{const n=Math.min(e.length,t.count);for(let r=0;r<n;r++){const s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new qn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ut("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){const s=t[n];pn.setFromBufferAttribute(s),this.morphTargetsRelative?(Gt.addVectors(this.boundingBox.min,pn.min),this.boundingBox.expandByPoint(Gt),Gt.addVectors(this.boundingBox.max,pn.max),this.boundingBox.expandByPoint(Gt)):(this.boundingBox.expandByPoint(pn.min),this.boundingBox.expandByPoint(pn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ut('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ut("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){const n=this.boundingSphere.center;if(pn.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];Er.setFromBufferAttribute(o),this.morphTargetsRelative?(Gt.addVectors(pn.min,Er.min),pn.expandByPoint(Gt),Gt.addVectors(pn.max,Er.max),pn.expandByPoint(Gt)):(pn.expandByPoint(Er.min),pn.expandByPoint(Er.max))}pn.getCenter(n);let r=0;for(let s=0,a=e.count;s<a;s++)Gt.fromBufferAttribute(e,s),r=Math.max(r,n.distanceToSquared(Gt));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Gt.fromBufferAttribute(o,c),l&&(qi.fromBufferAttribute(e,c),Gt.add(qi)),r=Math.max(r,n.distanceToSquared(Gt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&ut('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ut("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,r=t.normal,s=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new nn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new D,l[R]=new D;const h=new D,u=new D,d=new D,f=new se,p=new se,x=new se,m=new D,g=new D;function y(R,A,C){c[R]=c[A]=c[C]=1,h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,A),d.fromBufferAttribute(n,C),f.fromBufferAttribute(s,R),p.fromBufferAttribute(s,A),x.fromBufferAttribute(s,C),u.sub(h),d.sub(h),p.sub(f),x.sub(f);const L=1/(p.x*x.y-x.x*p.y);isFinite(L)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(d,-p.y).multiplyScalar(L),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(L),o[R].add(m),o[A].add(m),o[C].add(m),l[R].add(g),l[A].add(g),l[C].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let R=0,A=v.length;R<A;++R){const C=v[R],L=C.start,B=C.count;for(let I=L,U=L+B;I<U;I+=3)y(e.getX(I+0),e.getX(I+1),e.getX(I+2))}const M=new D,E=new D,S=new D,_=new D;function b(R){S.fromBufferAttribute(r,R),_.copy(S);const A=o[R];M.copy(A),M.sub(S.multiplyScalar(S.dot(A))).normalize(),E.crossVectors(_,A);const L=E.dot(l[R])<0?-1:1;a.setXYZW(R,M.x,M.y,M.z,L)}for(let R=0,A=n.count;R<A;++R)c[R]&&b(R);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new nn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const r=new D,s=new D,a=new D,o=new D,l=new D,c=new D,h=new D,u=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){const p=e.getX(d+0),x=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,p),s.fromBufferAttribute(t,x),a.fromBufferAttribute(t,m),h.subVectors(a,s),u.subVectors(r,s),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)r.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,s),u.subVectors(r,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Gt.fromBufferAttribute(e,t),Gt.normalize(),e.setXYZ(t,Gt.x,Gt.y,Gt.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,p=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let g=0;g<h;g++)d[p++]=c[f++]}return new nn(d,h,u)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Tt,n=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=e(l,n);t.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(r[l]=h,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const r=e.attributes;for(const c in r){const h=r[c];this.setAttribute(c,h.clone(t))}const s=e.morphAttributes;for(const c in s){const h=[],u=s[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class fu{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=Dn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,s=this.stride;r<s;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=al(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);const n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=al(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function al(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Dn()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}const rn=new D;class ys{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e!==void 0?ds(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyMatrix4(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyNormalMatrix(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.transformDirection(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=s,this}clone(e){if(e===void 0){hs("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return new nn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new ys(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){hs("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):da(e,this.data.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):fa(e,this.data.array)}}const Da=new D,pu=new D,mu=new Xe;class li{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const r=Da.subVectors(n,t).cross(pu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const r=e.delta(Da),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||mu.getNormalMatrix(e),r=this.coplanarPoint(Da).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let gu=0;class ci extends xi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gu++}),this.uuid=Dn(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Be(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(t){const s=r(e.textures),a=r(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Be().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new li().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new se().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new se().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const r=t.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class Yi extends ci{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Be(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Ki;const Ar=new D,Zi=new D,Ji=new D,$i=new se,Rr=new se,ol=new qe,Ss=new D,Cr=new D,Ms=new D,ll=new se,Na=new se,cl=new se;class Pr extends Pt{constructor(e=new Yi){if(super(),this.isSprite=!0,this.type="Sprite",Ki===void 0){Ki=new Tt;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new fu(t,5);Ki.setIndex([0,1,2,0,2,3]),Ki.setAttribute("position",new ys(n,3,0,!1)),Ki.setAttribute("uv",new ys(n,2,3,!1))}this.geometry=Ki,this.material=e,this.center=new se(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&ut('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Zi.setFromMatrixScale(this.matrixWorld),ol.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ji.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Zi.multiplyScalar(-Ji.z);const n=this.material.rotation;let r,s;n!==0&&(s=Math.cos(n),r=Math.sin(n));const a=this.center;bs(Ss.set(-.5,-.5,0),Ji,a,Zi,r,s),bs(Cr.set(.5,-.5,0),Ji,a,Zi,r,s),bs(Ms.set(.5,.5,0),Ji,a,Zi,r,s),ll.set(0,0),Na.set(1,0),cl.set(1,1);let o=e.ray.intersectTriangle(Ss,Cr,Ms,!1,Ar);if(o===null&&(bs(Cr.set(-.5,.5,0),Ji,a,Zi,r,s),Na.set(0,1),o=e.ray.intersectTriangle(Ss,Ms,Cr,!1,Ar),o===null))return;const l=e.ray.origin.distanceTo(Ar);l<e.near||l>e.far||t.push({distance:l,point:Ar.clone(),uv:gn.getInterpolation(Ar,Ss,Cr,Ms,ll,Na,cl,new se),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){const t=super.toJSON(e);return t.object.center=this.center.toArray(),t}}function bs(i,e,t,n,r,s){$i.subVectors(i,t).addScalar(.5).multiply(n),r!==void 0?(Rr.x=s*$i.x-r*$i.y,Rr.y=r*$i.x+s*$i.y):Rr.copy($i),i.copy(e),i.x+=Rr.x,i.y+=Rr.y,i.applyMatrix4(ol)}const Kn=new D,Fa=new D,ws=new D,Ts=new D;class Ua{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Kn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Kn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Kn.copy(this.origin).addScaledVector(this.direction,t),Kn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Fa.copy(e).add(t).multiplyScalar(.5),ws.copy(t).sub(e).normalize(),Ts.copy(this.origin).sub(Fa);const s=e.distanceTo(t)*.5,a=-this.direction.dot(ws),o=Ts.dot(this.direction),l=-Ts.dot(ws),c=Ts.lengthSq(),h=Math.abs(1-a*a);let u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=s*h,u>=0)if(d>=-p)if(d<=p){const x=1/h;u*=x,d*=x,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*s+o)),d=u>0?-s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(u=Math.max(0,-(a*s+o)),d=u>0?s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c);else d=a>0?-s:s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Fa).addScaledVector(ws,d),f}intersectSphere(e,t){if(e.radius<0)return null;Kn.subVectors(e.center,this.origin);const n=Kn.dot(this.direction),r=Kn.dot(Kn)-n*n,s=e.radius*e.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,s,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),h>=0?(s=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||s>r||((s>n||isNaN(n))&&(n=s),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>r)||((o>n||n!==n)&&(n=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Kn)!==null}intersectTriangle(e,t,n,r,s){const a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,x=t.y-a.y,m=t.z-a.z,g=n.x-a.x,y=n.y-a.y,v=n.z-a.z,M=Math.abs(l),E=Math.abs(c),S=Math.abs(h);let _,b,R,A,C,L,B,I,U,k,z,K;if(M>=E&&M>=S?(R=l,L=u,U=p,K=g,l>=0?(_=c,b=h,A=d,C=f,B=x,I=m,k=y,z=v):(_=h,b=c,A=f,C=d,B=m,I=x,k=v,z=y)):E>=S?(R=c,L=d,U=x,K=y,c>=0?(_=h,b=l,A=f,C=u,B=m,I=p,k=v,z=g):(_=l,b=h,A=u,C=f,B=p,I=m,k=g,z=v)):(R=h,L=f,U=m,K=v,h>=0?(_=l,b=c,A=u,C=d,B=p,I=x,k=g,z=y):(_=c,b=l,A=d,C=u,B=x,I=p,k=y,z=g)),R===0)return null;const G=_/R,H=b/R,Z=1/R,ae=A-G*L,Ee=C-H*L,q=B-G*U,ie=I-H*U,xe=k-G*K,ue=z-H*K,pe=xe*ie-ue*q,Ne=ae*ue-Ee*xe,gt=q*Ee-ie*ae;if(r){if(pe<0||Ne<0||gt<0)return null}else if((pe<0||Ne<0||gt<0)&&(pe>0||Ne>0||gt>0))return null;const Ue=pe+Ne+gt;if(Ue===0)return null;const Ve=Z*(pe*L+Ne*U+gt*K);return(Ue>0?Ve<0:Ve>0)?null:this.at(Ve/Ue,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Mi extends ci{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Be(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const hl=new qe,bi=new Ua,Es=new Cn,ul=new D,As=new D,Rs=new D,Cs=new D,Oa=new D,Ps=new D,dl=new D,Is=new D;class kt extends Pt{constructor(e=new Tt,t=new Mi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);const o=this.morphTargetInfluences;if(s&&o){Ps.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const h=o[l],u=s[l];h!==0&&(Oa.fromBufferAttribute(u,e),a?Ps.addScaledVector(Oa,h):Ps.addScaledVector(Oa.sub(t),h))}t.add(Ps)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Es.copy(n.boundingSphere),Es.applyMatrix4(s),bi.copy(e.ray).recast(e.near),!(Es.containsPoint(bi.origin)===!1&&(bi.intersectSphere(Es,ul)===null||bi.origin.distanceToSquared(ul)>(e.far-e.near)**2))&&(hl.copy(s).invert(),bi.copy(e.ray).applyMatrix4(hl),!(n.boundingBox!==null&&bi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,bi)))}_computeIntersections(e,t,n){let r;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=a[m.materialIndex],y=Math.max(m.start,f.start),v=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=y,E=v;M<E;M+=3){const S=o.getX(M),_=o.getX(M+1),b=o.getX(M+2);r=Ls(this,g,e,n,c,h,u,S,_,b),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{const p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const y=o.getX(m),v=o.getX(m+1),M=o.getX(m+2);r=Ls(this,a,e,n,c,h,u,y,v,M),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){const m=d[p],g=a[m.materialIndex],y=Math.max(m.start,f.start),v=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=y,E=v;M<E;M+=3){const S=M,_=M+1,b=M+2;r=Ls(this,g,e,n,c,h,u,S,_,b),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{const p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const y=m,v=m+1,M=m+2;r=Ls(this,a,e,n,c,h,u,y,v,M),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}}}function _u(i,e,t,n,r,s,a,o){let l;if(e.side===1?l=n.intersectTriangle(a,s,r,!0,o):l=n.intersectTriangle(r,s,a,e.side===0,o),l===null)return null;Is.copy(o),Is.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Is);return c<t.near||c>t.far?null:{distance:c,point:Is.clone(),object:i}}function Ls(i,e,t,n,r,s,a,o,l,c){i.getVertexPosition(o,As),i.getVertexPosition(l,Rs),i.getVertexPosition(c,Cs);const h=_u(i,e,t,n,As,Rs,Cs,dl);if(h){const u=new D;gn.getBarycoord(dl,As,Rs,Cs,u),r&&(h.uv=gn.getInterpolatedAttribute(r,o,l,c,u,new se)),s&&(h.uv1=gn.getInterpolatedAttribute(s,o,l,c,u,new se)),a&&(h.normal=gn.getInterpolatedAttribute(a,o,l,c,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new D,materialIndex:0};gn.getNormal(As,Rs,Cs,d.normal),h.face=d,h.barycoord=u}return h}const Ir=new ft,fl=new ft,pl=new ft,xu=new ft,ml=new qe,Ds=new D,ka=new Cn,gl=new qe,Ba=new Ua;class vu extends kt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Bo,this.bindMatrix=new qe,this.bindMatrixInverse=new qe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new qn),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ds),this.boundingBox.expandByPoint(Ds)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Cn),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ds),this.boundingSphere.expandByPoint(Ds)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){const n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ka.copy(this.boundingSphere),ka.applyMatrix4(r),e.ray.intersectsSphere(ka)!==!1&&(gl.copy(r).invert(),Ba.copy(e.ray).applyMatrix4(gl),!(this.boundingBox!==null&&Ba.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Ba)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new ft,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);const s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Bo?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Ph?this.bindMatrixInverse.copy(this.bindMatrix).invert():He("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,r=this.geometry;fl.fromBufferAttribute(r.attributes.skinIndex,e),pl.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(Ir.copy(t),t.set(0,0,0,0)):(Ir.set(t.x,t.y,t.z,1),t.set(0,0,0)),Ir.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){const a=pl.getComponent(s);if(a!==0){const o=fl.getComponent(s);ml.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(xu.copy(Ir).applyMatrix4(ml),a)}}return t.isVector4&&(t.w=Ir.w),t.applyMatrix4(this.bindMatrixInverse)}}class _l extends Pt{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Ns extends Wt{constructor(e=null,t=1,n=1,r,s,a,o,l,c=1003,h=1003,u,d){super(null,a,o,l,c,h,r,s,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const xl=new qe,yu=new qe;class za{constructor(e=[],t=[]){this.uuid=Dn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){He("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,r=this.bones.length;n<r;n++)this.boneInverses.push(new qe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new qe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let s=0,a=e.length;s<a;s++){const o=e[s]?e[s].matrixWorld:yu;xl.multiplyMatrices(o,t[s]),xl.toArray(n,s*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new za(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new Ns(t,e,e,1023,1015);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const r=this.bones[t];if(r.name===e)return r}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){const s=e.bones[n];let a=t[s];a===void 0&&(He("Skeleton: No bone found with UUID:",s),a=new _l),this.bones.push(a),this.boneInverses.push(new qe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let r=0,s=t.length;r<s;r++){const a=t[r];e.bones.push(a.uuid);const o=n[r];e.boneInverses.push(o.toArray())}return e}}class vl extends nn{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Qi=new qe,yl=new qe,Fs=[],Sl=new qn,Su=new qe,Lr=new kt,Dr=new Cn;class Ga extends kt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new vl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<n;r++)this.setMatrixAt(r,Su)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new qn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qi),Sl.copy(e.boundingBox).applyMatrix4(Qi),this.boundingBox.union(Sl)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Cn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qi),Dr.copy(e.boundingSphere).applyMatrix4(Qi),this.boundingSphere.union(Dr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,s=n.length+1,a=e*s+1;for(let o=0;o<n.length;o++)n[o]=r[a+o]}raycast(e,t){const n=this.matrixWorld,r=this.count;if(Lr.geometry=this.geometry,Lr.material=this.material,Lr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Dr.copy(this.boundingSphere),Dr.applyMatrix4(n),e.ray.intersectsSphere(Dr)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,Qi),yl.multiplyMatrices(n,Qi),Lr.matrixWorld=yl,Lr.raycast(e,Fs);for(let a=0,o=Fs.length;a<o;a++){const l=Fs[a];l.instanceId=s,l.object=this,t.push(l)}Fs.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new vl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ns(new Float32Array(r*this.count),r,this.count,1028,1015));const s=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=r*e;return s[l]=o,s.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const wi=new Cn,Mu=new se(.5,.5),Us=new D;class Ti{constructor(e=new li,t=new li,n=new li,r=new li,s=new li,a=new li){this.planes=[e,t,n,r,s,a]}set(e,t,n,r,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3,n=!1){const r=this.planes,s=e.elements,a=s[0],o=s[1],l=s[2],c=s[3],h=s[4],u=s[5],d=s[6],f=s[7],p=s[8],x=s[9],m=s[10],g=s[11],y=s[12],v=s[13],M=s[14],E=s[15];if(r[0].setComponents(c-a,f-h,g-p,E-y).normalize(),r[1].setComponents(c+a,f+h,g+p,E+y).normalize(),r[2].setComponents(c+o,f+u,g+x,E+v).normalize(),r[3].setComponents(c-o,f-u,g-x,E-v).normalize(),n)r[4].setComponents(l,d,m,M).normalize(),r[5].setComponents(c-l,f-d,g-m,E-M).normalize();else if(r[4].setComponents(c-l,f-d,g-m,E-M).normalize(),t===2e3)r[5].setComponents(c+l,f+d,g+m,E+M).normalize();else if(t===2001)r[5].setComponents(l,d,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),wi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),wi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(wi)}intersectsSprite(e){wi.center.set(0,0,0);const t=Mu.distanceTo(e.center);return wi.radius=.7071067811865476+t,wi.applyMatrix4(e.matrixWorld),this.intersectsSphere(wi)}intersectsSphere(e){const t=this.planes,n=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const r=t[n];if(Us.x=r.normal.x>0?e.max.x:e.min.x,Us.y=r.normal.y>0?e.max.y:e.min.y,Us.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Us)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Ml=new qe;class Ha{constructor(){this.coordinateSystem=2e3,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let r=0;r<t.length;r++){const s=t[r];Ml.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[r]===void 0&&(n[r]=new Ti),n[r].setFromProjectionMatrix(Ml,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Ti),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new Ha().copy(this)}}class bl extends Wt{constructor(e=[],t=301,n,r,s,a,o,l,c,h){super(e,t,n,r,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Nr extends Wt{constructor(e,t,n,r,s,a,o,l,c){super(e,t,n,r,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ji extends Wt{constructor(e,t,n=1014,r,s,a,o=1003,l=1003,c,h=1026,u=1){if(h!==1026&&h!==1027)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:u};super(d,r,s,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ga(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class wl extends ji{constructor(e,t=1014,n=301,r,s,a=1003,o=1003,l,c=1026){const h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,r,s,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Tl extends Wt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Pn extends Tt{constructor(e=1,t=1,n=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;p("z","y","x",-1,-1,n,t,e,a,s,0),p("z","y","x",1,-1,n,t,-e,a,s,1),p("x","z","y",1,1,e,n,t,r,a,2),p("x","z","y",1,-1,e,n,-t,r,a,3),p("x","y","z",1,-1,e,t,n,r,s,4),p("x","y","z",-1,-1,e,t,-n,r,s,5),this.setIndex(l),this.setAttribute("position",new Ye(c,3)),this.setAttribute("normal",new Ye(h,3)),this.setAttribute("uv",new Ye(u,2));function p(x,m,g,y,v,M,E,S,_,b,R){const A=M/_,C=E/b,L=M/2,B=E/2,I=S/2,U=_+1,k=b+1;let z=0,K=0;const G=new D;for(let H=0;H<k;H++){const Z=H*C-B;for(let ae=0;ae<U;ae++){const Ee=ae*A-L;G[x]=Ee*y,G[m]=Z*v,G[g]=I,c.push(G.x,G.y,G.z),G[x]=0,G[m]=0,G[g]=S>0?1:-1,h.push(G.x,G.y,G.z),u.push(ae/_),u.push(1-H/b),z+=1}}for(let H=0;H<b;H++)for(let Z=0;Z<_;Z++){const ae=d+Z+U*H,Ee=d+Z+U*(H+1),q=d+(Z+1)+U*(H+1),ie=d+(Z+1)+U*H;l.push(ae,Ee,ie),l.push(Ee,q,ie),K+=6}o.addGroup(f,K,R),f+=K,d+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Pn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Va extends Tt{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);const s=[],a=[],o=[],l=[],c=new D,h=new se;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){const f=n+u/t*r;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new Ye(a,3)),this.setAttribute("normal",new Ye(o,3)),this.setAttribute("uv",new Ye(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Va(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class In extends Tt{constructor(e=1,t=1,n=1,r=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};const c=this;r=Math.floor(r),s=Math.floor(s);const h=[],u=[],d=[],f=[];let p=0;const x=[],m=n/2;let g=0;y(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new Ye(u,3)),this.setAttribute("normal",new Ye(d,3)),this.setAttribute("uv",new Ye(f,2));function y(){const M=new D,E=new D;let S=0;const _=(t-e)/n;for(let b=0;b<=s;b++){const R=[],A=b/s,C=A*(t-e)+e;for(let L=0;L<=r;L++){const B=L/r,I=B*l+o,U=Math.sin(I),k=Math.cos(I);E.x=C*U,E.y=-A*n+m,E.z=C*k,u.push(E.x,E.y,E.z),M.set(U,_,k).normalize(),d.push(M.x,M.y,M.z),f.push(B,1-A),R.push(p++)}x.push(R)}for(let b=0;b<r;b++)for(let R=0;R<s;R++){const A=x[R][b],C=x[R+1][b],L=x[R+1][b+1],B=x[R][b+1];(e>0||R!==0)&&(h.push(A,C,B),S+=3),(t>0||R!==s-1)&&(h.push(C,L,B),S+=3)}c.addGroup(g,S,0),g+=S}function v(M){const E=p,S=new se,_=new D;let b=0;const R=M===!0?e:t,A=M===!0?1:-1;for(let L=1;L<=r;L++)u.push(0,m*A,0),d.push(0,A,0),f.push(.5,.5),p++;const C=p;for(let L=0;L<=r;L++){const I=L/r*l+o,U=Math.cos(I),k=Math.sin(I);_.x=R*k,_.y=m*A,_.z=R*U,u.push(_.x,_.y,_.z),d.push(0,A,0),S.x=U*.5+.5,S.y=k*.5*A+.5,f.push(S.x,S.y),p++}for(let L=0;L<r;L++){const B=E+L,I=C+L;M===!0?h.push(I,I+1,B):h.push(I+1,I,B),b+=3}c.addGroup(g,b,M===!0?1:2),g+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new In(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class cn extends In{constructor(e=1,t=1,n=32,r=1,s=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,s,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(e){return new cn(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Fr extends Tt{constructor(e=[],t=[],n=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:r};const s=[],a=[];o(r),c(n),h(),this.setAttribute("position",new Ye(s,3)),this.setAttribute("normal",new Ye(s.slice(),3)),this.setAttribute("uv",new Ye(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(y){const v=new D,M=new D,E=new D;for(let S=0;S<t.length;S+=3)f(t[S+0],v),f(t[S+1],M),f(t[S+2],E),l(v,M,E,y)}function l(y,v,M,E){const S=E+1,_=[];for(let b=0;b<=S;b++){_[b]=[];const R=y.clone().lerp(M,b/S),A=v.clone().lerp(M,b/S),C=S-b;for(let L=0;L<=C;L++)L===0&&b===S?_[b][L]=R:_[b][L]=R.clone().lerp(A,L/C)}for(let b=0;b<S;b++)for(let R=0;R<2*(S-b)-1;R++){const A=Math.floor(R/2);R%2===0?(d(_[b][A+1]),d(_[b+1][A]),d(_[b][A])):(d(_[b][A+1]),d(_[b+1][A+1]),d(_[b+1][A]))}}function c(y){const v=new D;for(let M=0;M<s.length;M+=3)v.x=s[M+0],v.y=s[M+1],v.z=s[M+2],v.normalize().multiplyScalar(y),s[M+0]=v.x,s[M+1]=v.y,s[M+2]=v.z}function h(){const y=new D;for(let v=0;v<s.length;v+=3){y.x=s[v+0],y.y=s[v+1],y.z=s[v+2];const M=m(y)/2/Math.PI+.5,E=g(y)/Math.PI+.5;a.push(M,1-E)}p(),u()}function u(){for(let y=0;y<a.length;y+=6){const v=a[y+0],M=a[y+2],E=a[y+4],S=Math.max(v,M,E),_=Math.min(v,M,E);S>.9&&_<.1&&(v<.2&&(a[y+0]+=1),M<.2&&(a[y+2]+=1),E<.2&&(a[y+4]+=1))}}function d(y){s.push(y.x,y.y,y.z)}function f(y,v){const M=y*3;v.x=e[M+0],v.y=e[M+1],v.z=e[M+2]}function p(){const y=new D,v=new D,M=new D,E=new D,S=new se,_=new se,b=new se;for(let R=0,A=0;R<s.length;R+=9,A+=6){y.set(s[R+0],s[R+1],s[R+2]),v.set(s[R+3],s[R+4],s[R+5]),M.set(s[R+6],s[R+7],s[R+8]),S.set(a[A+0],a[A+1]),_.set(a[A+2],a[A+3]),b.set(a[A+4],a[A+5]),E.copy(y).add(v).add(M).divideScalar(3);const C=m(E);x(S,A+0,y,C),x(_,A+2,v,C),x(b,A+4,M,C)}}function x(y,v,M,E){E<0&&y.x===1&&(a[v]=y.x-1),M.x===0&&M.z===0&&(a[v]=E/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function g(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Fr(e.vertices,e.indices,e.radius,e.detail)}}class er extends Fr{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,r=1/n,s=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(s,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new er(e.radius,e.detail)}}class Fn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){He("Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,r=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),s+=n.distanceTo(r),t.push(s),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let r=0;const s=n.length;let a;t?a=t:a=e*n[s-1];let o=0,l=s-1,c;for(;o<=l;)if(r=Math.floor(o+(l-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,n[r]===a)return r/(s-1);const h=n[r],d=n[r+1]-h,f=(a-h)/d;return(r+f)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);const a=this.getPoint(r),o=this.getPoint(s),l=t||(a.isVector2?new se:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new D,r=[],s=[],a=[],o=new D,l=new qe;for(let f=0;f<=e;f++){const p=f/e;r[f]=this.getTangentAt(p,new D)}s[0]=new D,a[0]=new D;let c=Number.MAX_VALUE;const h=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(r[f-1],r[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(et(r[f-1].dot(r[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(r[f],s[f])}if(t===!0){let f=Math.acos(et(s[0].dot(s[e]),-1,1));f/=e,r[0].dot(o.crossVectors(s[0],s[e]))>0&&(f=-f);for(let p=1;p<=e;p++)s[p].applyMatrix4(l.makeRotationAxis(r[p],f*p)),a[p].crossVectors(r[p],s[p])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}}class Wa extends Fn{constructor(e=0,t=0,n=1,r=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new se){const n=t,r=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(a?s=0:s=r),this.aClockwise===!0&&!a&&(s===r?s=-r:s=s-r);const o=this.aStartAngle+e*s;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class bu extends Wa{constructor(e,t,n,r,s,a){super(e,t,n,n,r,s,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Xa(){let i=0,e=0,t=0,n=0;function r(s,a,o,l){i=s,e=o,t=-3*s+3*a-2*o-l,n=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){r(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,u){let d=(a-s)/c-(o-s)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,r(a,o,d,f)},calc:function(s){const a=s*s,o=a*s;return i+e*s+t*a+n*o}}}const El=new D,Al=new D,qa=new Xa,Ya=new Xa,Ka=new Xa;class Rl extends Fn{constructor(e=[],t=!1,n="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new D){const n=t,r=this.points,s=r.length,a=(s-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=r[(o-1)%s]:(Al.subVectors(r[0],r[1]).add(r[0]),c=Al);const u=r[o%s],d=r[(o+1)%s];if(this.closed||o+2<s?h=r[(o+2)%s]:(El.subVectors(r[s-1],r[s-2]).add(r[s-1]),h=El),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),qa.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,x,m),Ya.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,x,m),Ka.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,x,m)}else this.curveType==="catmullrom"&&(qa.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Ya.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Ka.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(qa.calc(l),Ya.calc(l),Ka.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const r=e.points[t];this.points.push(new D().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Cl(i,e,t,n,r){const s=(n-e)*.5,a=(r-t)*.5,o=i*i,l=i*o;return(2*t-2*n+s+a)*l+(-3*t+3*n-2*s-a)*o+s*i+t}function wu(i,e){const t=1-i;return t*t*e}function Tu(i,e){return 2*(1-i)*i*e}function Eu(i,e){return i*i*e}function Ur(i,e,t,n){return wu(i,e)+Tu(i,t)+Eu(i,n)}function Au(i,e){const t=1-i;return t*t*t*e}function Ru(i,e){const t=1-i;return 3*t*t*i*e}function Cu(i,e){return 3*(1-i)*i*i*e}function Pu(i,e){return i*i*i*e}function Or(i,e,t,n,r){return Au(i,e)+Ru(i,t)+Cu(i,n)+Pu(i,r)}class Pl extends Fn{constructor(e=new se,t=new se,n=new se,r=new se){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new se){const n=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(Or(e,r.x,s.x,a.x,o.x),Or(e,r.y,s.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Iu extends Fn{constructor(e=new D,t=new D,n=new D,r=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new D){const n=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(Or(e,r.x,s.x,a.x,o.x),Or(e,r.y,s.y,a.y,o.y),Or(e,r.z,s.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Il extends Fn{constructor(e=new se,t=new se){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new se){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new se){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Lu extends Fn{constructor(e=new D,t=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new D){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new D){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Ll extends Fn{constructor(e=new se,t=new se,n=new se){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new se){const n=t,r=this.v0,s=this.v1,a=this.v2;return n.set(Ur(e,r.x,s.x,a.x),Ur(e,r.y,s.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Dl extends Fn{constructor(e=new D,t=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new D){const n=t,r=this.v0,s=this.v1,a=this.v2;return n.set(Ur(e,r.x,s.x,a.x),Ur(e,r.y,s.y,a.y),Ur(e,r.z,s.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Nl extends Fn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new se){const n=t,r=this.points,s=(r.length-1)*e,a=Math.floor(s),o=s-a,l=r[a===0?a:a-1],c=r[a],h=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Cl(o,l.x,c.x,h.x,u.x),Cl(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const r=e.points[t];this.points.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const r=e.points[t];this.points.push(new se().fromArray(r))}return this}}var Os=Object.freeze({__proto__:null,ArcCurve:bu,CatmullRomCurve3:Rl,CubicBezierCurve:Pl,CubicBezierCurve3:Iu,EllipseCurve:Wa,LineCurve:Il,LineCurve3:Lu,QuadraticBezierCurve:Ll,QuadraticBezierCurve3:Dl,SplineCurve:Nl});class Du extends Fn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Os[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),r=this.getCurveLengths();let s=0;for(;s<r.length;){if(r[s]>=n){const a=r[s]-n,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}s++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let r=0,s=this.curves;r<s.length;r++){const a=s[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const r=e.curves[t];this.curves.push(new Os[r.type]().fromJSON(r))}return this.cacheLengths=null,this}}class Fl extends Du{constructor(e){super(),this.type="Path",this.currentPoint=new se,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new Il(this.currentPoint.clone(),new se(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){const s=new Ll(this.currentPoint.clone(),new se(e,t),new se(n,r));return this.curves.push(s),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,s,a){const o=new Pl(this.currentPoint.clone(),new se(e,t),new se(n,r),new se(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new Nl(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,s,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,r,s,a),this}absarc(e,t,n,r,s,a){return this.absellipse(e,t,n,n,r,s,a),this}ellipse(e,t,n,r,s,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,r,s,a,o,l),this}absellipse(e,t,n,r,s,a,o,l){const c=new Wa(e,t,n,r,s,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class kr extends Fl{constructor(e){super(e),this.uuid=Dn(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const r=e.holes[t];this.holes.push(new Fl().fromJSON(r))}return this}}function Nu(i,e,t=2){const n=e&&e.length,r=n?e[0]*t:i.length;let s=Ul(i,0,r,t,!0);const a=[];if(!s||s.next===s.prev)return a;let o,l,c;if(n&&(s=Bu(i,e,s,t)),i.length>80*t){o=i[0],l=i[1];let h=o,u=l;for(let d=t;d<r;d+=t){const f=i[d],p=i[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Br(s,a,t,o,l,c,0),a}function Ul(i,e,t,n,r){let s;if(r===Ju(i,e,t,n)>0)for(let a=e;a<t;a+=n)s=zl(a/n|0,i[a],i[a+1],s);else for(let a=t-n;a>=e;a-=n)s=zl(a/n|0,i[a],i[a+1],s);return s&&tr(s,s.next)&&(Hr(s),s=s.next),s}function Ei(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(tr(t,t.next)||Et(t.prev,t,t.next)===0)){if(Hr(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Br(i,e,t,n,r,s,a){if(!i)return;!a&&s&&Wu(i,n,r,s);let o=i;for(;i.prev!==i.next;){const l=i.prev,c=i.next;if(s?Uu(i,n,r,s):Fu(i)){e.push(l.i,i.i,c.i),Hr(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Ou(Ei(i),e),Br(i,e,t,n,r,s,2)):a===2&&ku(i,e,t,n,r,s):Br(Ei(i),e,t,n,r,s,1);break}}}function Fu(i){const e=i.prev,t=i,n=i.next;if(Et(e,t,n)>=0)return!1;const r=e.x,s=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=Math.min(r,s,a),u=Math.min(o,l,c),d=Math.max(r,s,a),f=Math.max(o,l,c);let p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&zr(r,o,s,l,a,c,p.x,p.y)&&Et(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Uu(i,e,t,n){const r=i.prev,s=i,a=i.next;if(Et(r,s,a)>=0)return!1;const o=r.x,l=s.x,c=a.x,h=r.y,u=s.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),x=Math.max(o,l,c),m=Math.max(h,u,d),g=Za(f,p,e,t,n),y=Za(x,m,e,t,n);let v=i.prevZ,M=i.nextZ;for(;v&&v.z>=g&&M&&M.z<=y;){if(v.x>=f&&v.x<=x&&v.y>=p&&v.y<=m&&v!==r&&v!==a&&zr(o,h,l,u,c,d,v.x,v.y)&&Et(v.prev,v,v.next)>=0||(v=v.prevZ,M.x>=f&&M.x<=x&&M.y>=p&&M.y<=m&&M!==r&&M!==a&&zr(o,h,l,u,c,d,M.x,M.y)&&Et(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=x&&v.y>=p&&v.y<=m&&v!==r&&v!==a&&zr(o,h,l,u,c,d,v.x,v.y)&&Et(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;M&&M.z<=y;){if(M.x>=f&&M.x<=x&&M.y>=p&&M.y<=m&&M!==r&&M!==a&&zr(o,h,l,u,c,d,M.x,M.y)&&Et(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Ou(i,e){let t=i;do{const n=t.prev,r=t.next.next;!tr(n,r)&&kl(n,t,t.next,r)&&Gr(n,r)&&Gr(r,n)&&(e.push(n.i,t.i,r.i),Hr(t),Hr(t.next),t=i=r),t=t.next}while(t!==i);return Ei(t)}function ku(i,e,t,n,r,s){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Yu(a,o)){let l=Bl(a,o);a=Ei(a,a.next),l=Ei(l,l.next),Br(a,e,t,n,r,s,0),Br(l,e,t,n,r,s,0);return}o=o.next}a=a.next}while(a!==i)}function Bu(i,e,t,n){const r=[];for(let s=0,a=e.length;s<a;s++){const o=e[s]*n,l=s<a-1?e[s+1]*n:i.length,c=Ul(i,o,l,n,!1);c===c.next&&(c.steiner=!0),r.push(qu(c))}r.sort(zu);for(let s=0;s<r.length;s++)t=Gu(r[s],t);return t}function zu(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),r=(e.next.y-e.y)/(e.next.x-e.x);t=n-r}return t}function Gu(i,e){const t=Hu(i,e);if(!t)return e;const n=Bl(t,i);return Ei(n,n.next),Ei(t,t.next)}function Hu(i,e){let t=e;const n=i.x,r=i.y;let s=-1/0,a;if(tr(i,t))return t;do{if(tr(i,t.next))return t.next;if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){const u=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>s&&(s=u,a=t.x<t.next.x?t:t.next,u===n))return a}t=t.next}while(t!==e);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&Ol(r<c?n:s,r,l,c,r<c?s:n,r,t.x,t.y)){const u=Math.abs(r-t.y)/(n-t.x);Gr(t,i)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&Vu(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function Vu(i,e){return Et(i.prev,i,e.prev)<0&&Et(e.next,i,i.next)<0}function Wu(i,e,t,n){let r=i;do r.z===0&&(r.z=Za(r.x,r.y,e,t,n)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==i);r.prevZ.nextZ=null,r.prevZ=null,Xu(r)}function Xu(i){let e,t=1;do{let n=i,r;i=null;let s=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(r=n,n=n.nextZ,o--):(r=a,a=a.nextZ,l--),s?s.nextZ=r:i=r,r.prevZ=s,s=r;n=a}s.nextZ=null,t*=2}while(e>1);return i}function Za(i,e,t,n,r){return i=(i-t)*r|0,e=(e-n)*r|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function qu(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Ol(i,e,t,n,r,s,a,o){return(r-a)*(e-o)>=(i-a)*(s-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(r-a)*(n-o)}function zr(i,e,t,n,r,s,a,o){return!(i===a&&e===o)&&Ol(i,e,t,n,r,s,a,o)}function Yu(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!Ku(i,e)&&(Gr(i,e)&&Gr(e,i)&&Zu(i,e)&&(Et(i.prev,i,e.prev)||Et(i,e.prev,e))||tr(i,e)&&Et(i.prev,i,i.next)>0&&Et(e.prev,e,e.next)>0)}function Et(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function tr(i,e){return i.x===e.x&&i.y===e.y}function kl(i,e,t,n){const r=Bs(Et(i,e,t)),s=Bs(Et(i,e,n)),a=Bs(Et(t,n,i)),o=Bs(Et(t,n,e));return!!(r!==s&&a!==o||r===0&&ks(i,t,e)||s===0&&ks(i,n,e)||a===0&&ks(t,i,n)||o===0&&ks(t,e,n))}function ks(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Bs(i){return i>0?1:i<0?-1:0}function Ku(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&kl(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Gr(i,e){return Et(i.prev,i,i.next)<0?Et(i,e,i.next)>=0&&Et(i,i.prev,e)>=0:Et(i,e,i.prev)<0||Et(i,i.next,e)<0}function Zu(i,e){let t=i,n=!1;const r=(i.x+e.x)/2,s=(i.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&r<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Bl(i,e){const t=Ja(i.i,i.x,i.y),n=Ja(e.i,e.x,e.y),r=i.next,s=e.prev;return i.next=e,e.prev=i,t.next=r,r.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function zl(i,e,t,n){const r=Ja(i,e,t);return n?(r.next=n.next,r.prev=n,n.next.prev=r,n.next=r):(r.prev=r,r.next=r),r}function Hr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ja(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ju(i,e,t,n){let r=0;for(let s=e,a=t-n;s<t;s+=n)r+=(i[a]-i[s])*(i[s+1]+i[a+1]),a=s;return r}class $u{static triangulate(e,t,n=2){return Nu(e,t,n)}}class nr{static area(e){const t=e.length;let n=0;for(let r=t-1,s=0;s<t;r=s++)n+=e[r].x*e[s].y-e[s].x*e[r].y;return n*.5}static isClockWise(e){return nr.area(e)<0}static triangulateShape(e,t){const n=[],r=[],s=[];Gl(e),Hl(n,e);let a=e.length;t.forEach(Gl);for(let l=0;l<t.length;l++)r.push(a),a+=t[l].length,Hl(n,t[l]);const o=$u.triangulate(n,r);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}}function Gl(i){const e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Hl(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}class ir extends Tt{constructor(e=new kr([new se(.5,.5),new se(-.5,.5),new se(-.5,-.5),new se(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,r=[],s=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];a(c)}this.setAttribute("position",new Ye(r,3)),this.setAttribute("uv",new Ye(s,2)),this.computeVertexNormals();function a(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:f-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const g=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:Qu;let v,M=!1,E,S,_,b;if(g){v=g.getSpacedPoints(h),M=!0,d=!1;const te=g.isCatmullRomCurve3?g.closed:!1;E=g.computeFrenetFrames(h,te),S=new D,_=new D,b=new D}d||(m=0,f=0,p=0,x=0);const R=o.extractPoints(c);let A=R.shape;const C=R.holes;if(!nr.isClockWise(A)){A=A.reverse();for(let te=0,le=C.length;te<le;te++){const re=C[te];nr.isClockWise(re)&&(C[te]=re.reverse())}}function B(te){const re=10000000000000001e-36;let Ae=te[0];for(let Me=1;Me<=te.length;Me++){const Je=Me%te.length,Fe=te[Je],nt=Fe.x-Ae.x,it=Fe.y-Ae.y,pt=nt*nt+it*it,O=Math.max(Math.abs(Fe.x),Math.abs(Fe.y),Math.abs(Ae.x),Math.abs(Ae.y)),Ft=re*O*O;if(pt<=Ft){te.splice(Je,1),Me--;continue}Ae=Fe}}B(A),C.forEach(B);const I=C.length,U=A;for(let te=0;te<I;te++){const le=C[te];A=A.concat(le)}function k(te,le,re){return le||ut("ExtrudeGeometry: vec does not exist"),te.clone().addScaledVector(le,re)}const z=A.length;function K(te,le,re){let Ae,Me,Je;const Fe=te.x-le.x,nt=te.y-le.y,it=re.x-te.x,pt=re.y-te.y,O=Fe*Fe+nt*nt,Ft=Fe*pt-nt*it;if(Math.abs(Ft)>Number.EPSILON){const tt=Math.sqrt(O),vt=Math.sqrt(it*it+pt*pt),ve=le.x-nt/tt,Ct=le.y+Fe/tt,Ge=re.x-pt/vt,We=re.y+it/vt,P=((Ge-ve)*pt-(We-Ct)*it)/(Fe*pt-nt*it);Ae=ve+Fe*P-te.x,Me=Ct+nt*P-te.y;const w=Ae*Ae+Me*Me;if(w<=2)return new se(Ae,Me);Je=Math.sqrt(w/2)}else{let tt=!1;Fe>Number.EPSILON?it>Number.EPSILON&&(tt=!0):Fe<-Number.EPSILON?it<-Number.EPSILON&&(tt=!0):Math.sign(nt)===Math.sign(pt)&&(tt=!0),tt?(Ae=-nt,Me=Fe,Je=Math.sqrt(O)):(Ae=Fe,Me=nt,Je=Math.sqrt(O/2))}return new se(Ae/Je,Me/Je)}const G=[];for(let te=0,le=U.length,re=le-1,Ae=te+1;te<le;te++,re++,Ae++)re===le&&(re=0),Ae===le&&(Ae=0),G[te]=K(U[te],U[re],U[Ae]);const H=[];let Z,ae=G.concat();for(let te=0,le=I;te<le;te++){const re=C[te];Z=[];for(let Ae=0,Me=re.length,Je=Me-1,Fe=Ae+1;Ae<Me;Ae++,Je++,Fe++)Je===Me&&(Je=0),Fe===Me&&(Fe=0),Z[Ae]=K(re[Ae],re[Je],re[Fe]);H.push(Z),ae=ae.concat(Z)}let Ee;if(m===0)Ee=nr.triangulateShape(U,C);else{const te=[],le=[];for(let re=0;re<m;re++){const Ae=re/m,Me=f*Math.cos(Ae*Math.PI/2),Je=p*Math.sin(Ae*Math.PI/2)+x;for(let Fe=0,nt=U.length;Fe<nt;Fe++){const it=k(U[Fe],G[Fe],Je);Ne(it.x,it.y,-Me),Ae===0&&te.push(it)}for(let Fe=0,nt=I;Fe<nt;Fe++){const it=C[Fe];Z=H[Fe];const pt=[];for(let O=0,Ft=it.length;O<Ft;O++){const tt=k(it[O],Z[O],Je);Ne(tt.x,tt.y,-Me),Ae===0&&pt.push(tt)}Ae===0&&le.push(pt)}}Ee=nr.triangulateShape(te,le)}const q=Ee.length,ie=p+x;for(let te=0;te<z;te++){const le=d?k(A[te],ae[te],ie):A[te];M?(_.copy(E.normals[0]).multiplyScalar(le.x),S.copy(E.binormals[0]).multiplyScalar(le.y),b.copy(v[0]).add(_).add(S),Ne(b.x,b.y,b.z)):Ne(le.x,le.y,0)}for(let te=1;te<=h;te++)for(let le=0;le<z;le++){const re=d?k(A[le],ae[le],ie):A[le];M?(_.copy(E.normals[te]).multiplyScalar(re.x),S.copy(E.binormals[te]).multiplyScalar(re.y),b.copy(v[te]).add(_).add(S),Ne(b.x,b.y,b.z)):Ne(re.x,re.y,u/h*te)}for(let te=m-1;te>=0;te--){const le=te/m,re=f*Math.cos(le*Math.PI/2),Ae=p*Math.sin(le*Math.PI/2)+x;for(let Me=0,Je=U.length;Me<Je;Me++){const Fe=k(U[Me],G[Me],Ae);Ne(Fe.x,Fe.y,u+re)}for(let Me=0,Je=C.length;Me<Je;Me++){const Fe=C[Me];Z=H[Me];for(let nt=0,it=Fe.length;nt<it;nt++){const pt=k(Fe[nt],Z[nt],Ae);M?Ne(pt.x,pt.y+v[h-1].y,v[h-1].x+re):Ne(pt.x,pt.y,u+re)}}}xe(),ue();function xe(){const te=r.length/3;if(d){let le=0,re=z*le;for(let Ae=0;Ae<q;Ae++){const Me=Ee[Ae];gt(Me[2]+re,Me[1]+re,Me[0]+re)}le=h+m*2,re=z*le;for(let Ae=0;Ae<q;Ae++){const Me=Ee[Ae];gt(Me[0]+re,Me[1]+re,Me[2]+re)}}else{for(let le=0;le<q;le++){const re=Ee[le];gt(re[2],re[1],re[0])}for(let le=0;le<q;le++){const re=Ee[le];gt(re[0]+z*h,re[1]+z*h,re[2]+z*h)}}n.addGroup(te,r.length/3-te,0)}function ue(){const te=r.length/3;let le=0;pe(U,le),le+=U.length;for(let re=0,Ae=C.length;re<Ae;re++){const Me=C[re];pe(Me,le),le+=Me.length}n.addGroup(te,r.length/3-te,1)}function pe(te,le){let re=te.length;for(;--re>=0;){const Ae=re;let Me=re-1;Me<0&&(Me=te.length-1);for(let Je=0,Fe=h+m*2;Je<Fe;Je++){const nt=z*Je,it=z*(Je+1),pt=le+Ae+nt,O=le+Me+nt,Ft=le+Me+it,tt=le+Ae+it;Ue(pt,O,Ft,tt)}}}function Ne(te,le,re){l.push(te),l.push(le),l.push(re)}function gt(te,le,re){Ve(te),Ve(le),Ve(re);const Ae=r.length/3,Me=y.generateTopUV(n,r,Ae-3,Ae-2,Ae-1);Ze(Me[0]),Ze(Me[1]),Ze(Me[2])}function Ue(te,le,re,Ae){Ve(te),Ve(le),Ve(Ae),Ve(le),Ve(re),Ve(Ae);const Me=r.length/3,Je=y.generateSideWallUV(n,r,Me-6,Me-3,Me-2,Me-1);Ze(Je[0]),Ze(Je[1]),Ze(Je[3]),Ze(Je[1]),Ze(Je[2]),Ze(Je[3])}function Ve(te){r.push(l[te*3+0]),r.push(l[te*3+1]),r.push(l[te*3+2])}function Ze(te){s.push(te.x),s.push(te.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return ju(t,n,e)}static fromJSON(e,t){const n=[];for(let s=0,a=e.shapes.length;s<a;s++){const o=t[e.shapes[s]];n.push(o)}const r=e.options.extrudePath;return r!==void 0&&(e.options.extrudePath=new Os[r.type]().fromJSON(r)),new ir(n,e.options)}}const Qu={generateTopUV:function(i,e,t,n,r){const s=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[r*3],h=e[r*3+1];return[new se(s,a),new se(o,l),new se(c,h)]},generateSideWallUV:function(i,e,t,n,r,s){const a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[r*3],f=e[r*3+1],p=e[r*3+2],x=e[s*3],m=e[s*3+1],g=e[s*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new se(a,1-l),new se(c,1-u),new se(d,1-p),new se(x,1-g)]:[new se(o,1-l),new se(h,1-u),new se(f,1-p),new se(m,1-g)]}};function ju(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,r=i.length;n<r;n++){const s=i[n];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class $a extends Fr{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new $a(e.radius,e.detail)}}class zs extends Tt{constructor(e=[new se(0,-.5),new se(.5,0),new se(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=et(r,0,Math.PI*2);const s=[],a=[],o=[],l=[],c=[],h=1/t,u=new D,d=new se,f=new D,p=new D,x=new D;let m=0,g=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:m=e[y+1].x-e[y].x,g=e[y+1].y-e[y].y,f.x=g*1,f.y=-m,f.z=g*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:m=e[y+1].x-e[y].x,g=e[y+1].y-e[y].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(p)}for(let y=0;y<=t;y++){const v=n+y*h*r,M=Math.sin(v),E=Math.cos(v);for(let S=0;S<=e.length-1;S++){u.x=e[S].x*M,u.y=e[S].y,u.z=e[S].x*E,a.push(u.x,u.y,u.z),d.x=y/t,d.y=S/(e.length-1),o.push(d.x,d.y);const _=l[3*S+0]*M,b=l[3*S+1],R=l[3*S+0]*E;c.push(_,b,R)}}for(let y=0;y<t;y++)for(let v=0;v<e.length-1;v++){const M=v+y*e.length,E=M,S=M+e.length,_=M+e.length+1,b=M+1;s.push(E,S,b),s.push(_,b,S)}this.setIndex(s),this.setAttribute("position",new Ye(a,3)),this.setAttribute("uv",new Ye(o,2)),this.setAttribute("normal",new Ye(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new zs(e.points,e.segments,e.phiStart,e.phiLength)}}class Vr extends Fr{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],r=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,r,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Vr(e.radius,e.detail)}}class xn extends Tt{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};const s=e/2,a=t/2,o=Math.floor(n),l=Math.floor(r),c=o+1,h=l+1,u=e/o,d=t/l,f=[],p=[],x=[],m=[];for(let g=0;g<h;g++){const y=g*d-a;for(let v=0;v<c;v++){const M=v*u-s;p.push(M,-y,0),x.push(0,0,1),m.push(v/o),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<o;y++){const v=y+c*g,M=y+c*(g+1),E=y+1+c*(g+1),S=y+1+c*g;f.push(v,M,S),f.push(M,E,S)}this.setIndex(f),this.setAttribute("position",new Ye(p,3)),this.setAttribute("normal",new Ye(x,3)),this.setAttribute("uv",new Ye(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new xn(e.width,e.height,e.widthSegments,e.heightSegments)}}class Gs extends Tt{constructor(e=.5,t=1,n=32,r=1,s=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:s,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);const o=[],l=[],c=[],h=[];let u=e;const d=(t-e)/r,f=new D,p=new se;for(let x=0;x<=r;x++){for(let m=0;m<=n;m++){const g=s+m/n*a;f.x=u*Math.cos(g),f.y=u*Math.sin(g),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,h.push(p.x,p.y)}u+=d}for(let x=0;x<r;x++){const m=x*(n+1);for(let g=0;g<n;g++){const y=g+m,v=y,M=y+n+1,E=y+n+2,S=y+1;o.push(v,M,S),o.push(M,E,S)}}this.setIndex(o),this.setAttribute("position",new Ye(l,3)),this.setAttribute("normal",new Ye(c,3)),this.setAttribute("uv",new Ye(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Gs(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Un extends Tt{constructor(e=1,t=32,n=16,r=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new D,d=new D,f=[],p=[],x=[],m=[];for(let g=0;g<=n;g++){const y=[],v=g/n,M=a+v*o,E=e*Math.cos(M),S=Math.sqrt(e*e-E*E);let _=0;g===0&&a===0?_=.5/t:g===n&&l===Math.PI&&(_=-.5/t);for(let b=0;b<=t;b++){const R=b/t,A=r+R*s;u.x=-S*Math.cos(A),u.y=E,u.z=S*Math.sin(A),p.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),m.push(R+_,1-v),y.push(c++)}h.push(y)}for(let g=0;g<n;g++)for(let y=0;y<t;y++){const v=h[g][y+1],M=h[g][y],E=h[g+1][y],S=h[g+1][y+1];(g!==0||a>0)&&f.push(v,M,S),(g!==n-1||l<Math.PI)&&f.push(M,E,S)}this.setIndex(f),this.setAttribute("position",new Ye(p,3)),this.setAttribute("normal",new Ye(x,3)),this.setAttribute("uv",new Ye(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Un(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class On extends Tt{constructor(e=1,t=.4,n=12,r=48,s=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:s,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);const l=[],c=[],h=[],u=[],d=new D,f=new D,p=new D;for(let x=0;x<=n;x++){const m=a+x/n*o;for(let g=0;g<=r;g++){const y=g/r*s;f.x=(e+t*Math.cos(m))*Math.cos(y),f.y=(e+t*Math.cos(m))*Math.sin(y),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(y),d.y=e*Math.sin(y),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(g/r),u.push(x/n)}}for(let x=1;x<=n;x++)for(let m=1;m<=r;m++){const g=(r+1)*x+m-1,y=(r+1)*(x-1)+m-1,v=(r+1)*(x-1)+m,M=(r+1)*x+m;l.push(g,y,M),l.push(y,v,M)}this.setIndex(l),this.setAttribute("position",new Ye(c,3)),this.setAttribute("normal",new Ye(h,3)),this.setAttribute("uv",new Ye(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new On(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}}class Qa extends Tt{constructor(e=new Dl(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),t=64,n=1,r=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:s};const a=e.computeFrenetFrames(t,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new D,l=new D,c=new se;let h=new D;const u=[],d=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Ye(u,3)),this.setAttribute("normal",new Ye(d,3)),this.setAttribute("uv",new Ye(f,2));function x(){for(let v=0;v<t;v++)m(v);m(s===!1?t:0),y(),g()}function m(v){h=e.getPointAt(v/t,h);const M=a.normals[v],E=a.binormals[v];for(let S=0;S<=r;S++){const _=S/r*Math.PI*2,b=Math.sin(_),R=-Math.cos(_);l.x=R*M.x+b*E.x,l.y=R*M.y+b*E.y,l.z=R*M.z+b*E.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function g(){for(let v=1;v<=t;v++)for(let M=1;M<=r;M++){const E=(r+1)*(v-1)+(M-1),S=(r+1)*v+(M-1),_=(r+1)*v+M,b=(r+1)*(v-1)+M;p.push(E,S,b),p.push(S,_,b)}}function y(){for(let v=0;v<=t;v++)for(let M=0;M<=r;M++)c.x=v/t,c.y=M/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new Qa(new Os[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}function rr(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const r=i[t][n];if(Vl(r))r.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=r.clone();else if(Array.isArray(r))if(Vl(r[0])){const s=[];for(let a=0,o=r.length;a<o;a++)s[a]=r[a].clone();e[t][n]=s}else e[t][n]=r.slice();else e[t][n]=r}}return e}function sn(i){const e={};for(let t=0;t<i.length;t++){const n=rr(i[t]);for(const r in n)e[r]=n[r]}return e}function Vl(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function ed(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Wl(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:at.workingColorSpace}const td={clone:rr,merge:sn};var nd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,id=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Zn extends ci{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=nd,this.fragmentShader=id,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=rr(e.uniforms),this.uniformsGroups=ed(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case"t":this.uniforms[n].value=t[r.value]||null;break;case"c":this.uniforms[n].value=new Be().setHex(r.value);break;case"v2":this.uniforms[n].value=new se().fromArray(r.value);break;case"v3":this.uniforms[n].value=new D().fromArray(r.value);break;case"v4":this.uniforms[n].value=new ft().fromArray(r.value);break;case"m3":this.uniforms[n].value=new Xe().fromArray(r.value);break;case"m4":this.uniforms[n].value=new qe().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Xl extends Zn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class hi extends ci{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Be(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Be(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new se(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Wr extends ci{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Be(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Be(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new se(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class rd extends ci{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class sd extends ci{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class ja extends Pt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Be(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class ad extends ja{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Pt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Be(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const eo=new qe,ql=new D,Yl=new D;class Kl{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new se(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ti,this._frameExtents=new se(1,1),this._viewportCount=1,this._viewports=[new ft(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;ql.setFromMatrixPosition(e.matrixWorld),t.position.copy(ql),Yl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Yl),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){eo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(eo,e.coordinateSystem,e.reversedDepth);const s=this._frameExtents,a=r?r.z/s.x:1,o=r?r.w/s.y:1,l=r?r.x/s.x:0,c=r?r.y/s.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(eo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Hs=new D,Vs=new vi,kn=new D;class Zl extends Pt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qe,this.projectionMatrix=new qe,this.projectionMatrixInverse=new qe,this.coordinateSystem=2e3,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Hs,Vs,kn),kn.x===1&&kn.y===1&&kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Hs,Vs,kn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Hs,Vs,kn),kn.x===1&&kn.y===1&&kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Hs,Vs,kn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const ui=new D,Jl=new se,$l=new se;class vn extends Zl{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Sr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(yr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Sr*2*Math.atan(Math.tan(yr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ui.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ui.x,ui.y).multiplyScalar(-e/ui.z),ui.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ui.x,ui.y).multiplyScalar(-e/ui.z)}getViewSize(e,t){return this.getViewBounds(e,Jl,$l),t.subVectors($l,Jl)}setViewOffset(e,t,n,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(yr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,t-=a.offsetY*n/c,r*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class od extends Kl{constructor(){super(new vn(90,1,.5,500)),this.isPointLightShadow=!0}}class Ql extends ja{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=r,this.shadow=new od}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}}class to extends Zl{constructor(e=-1,t=1,n=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=n-e,a=n+e,o=r+t,l=r-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class ld extends Kl{constructor(){super(new to(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class cd extends ja{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Pt.DEFAULT_UP),this.updateMatrix(),this.target=new Pt,this.shadow=new ld}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const sr=-90,ar=1;class no extends Pt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new vn(sr,ar,e,t);r.layers=this.layers,this.add(r);const s=new vn(sr,ar,e,t);s.layers=this.layers,this.add(s);const a=new vn(sr,ar,e,t);a.layers=this.layers,this.add(a);const o=new vn(sr,ar,e,t);o.layers=this.layers,this.add(o);const l=new vn(sr,ar,e,t);l.layers=this.layers,this.add(l);const c=new vn(sr,ar,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,r,s,a,o,l]=t;for(const c of t)this.remove(c);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;const x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,1,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,r),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class hd extends vn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}const jl=new se;class ec{constructor(e=new se(1/0,1/0),t=new se(-1/0,-1/0)){this.isBox2=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=jl.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(e){return this.isEmpty()?e.set(0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,jl).distanceTo(e)}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}function tc(i,e,t,n){const r=ud(n);switch(t){case 1021:return i*e;case 1028:return i*e/r.components*r.byteLength;case 1029:return i*e/r.components*r.byteLength;case 1030:return i*e*2/r.components*r.byteLength;case 1031:return i*e*2/r.components*r.byteLength;case 1022:return i*e*3/r.components*r.byteLength;case 1023:return i*e*4/r.components*r.byteLength;case 1033:return i*e*4/r.components*r.byteLength;case 33776:case 33777:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(i,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(i,8)*Math.max(e,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37808:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(i/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(i/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ud(i){switch(i){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}})),typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function nc(){let i=null,e=!1,t=null,n=null;function r(s,a){n=i.requestAnimationFrame(r),t(s,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function dd(i){const e=new WeakMap;function t(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){const p=u[d],x=u[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++d,u[d]=x)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){const x=u[f];i.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var fd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,pd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,md=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,gd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,_d=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,xd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,vd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,yd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Sd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Md=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Td=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ed=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ad=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Rd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Cd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Pd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Id=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ld=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Dd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Nd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Fd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Ud=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Od=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,kd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,zd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Gd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Hd="gl_FragColor = linearToOutputTexel( gl_FragColor );",Vd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Wd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Xd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,qd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Yd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Kd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Zd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Jd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$d=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Qd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,ef=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,tf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,nf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,sf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,af=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,of=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,cf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,hf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,uf=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,df=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ff=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,pf=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,mf=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,gf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_f=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,yf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Sf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Mf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,bf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Tf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ef=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Af=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Rf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Pf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,If=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Lf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Df=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ff=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Uf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Of=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,kf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Bf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,zf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Gf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Hf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Vf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Wf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,qf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Yf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Kf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Zf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Jf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,$f=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Qf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,jf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ep=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,tp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,np=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,ip=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,rp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,sp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ap=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,op=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,lp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,cp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,hp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,up=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,dp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Qe={alphahash_fragment:fd,alphahash_pars_fragment:pd,alphamap_fragment:md,alphamap_pars_fragment:gd,alphatest_fragment:_d,alphatest_pars_fragment:xd,aomap_fragment:vd,aomap_pars_fragment:yd,batching_pars_vertex:Sd,batching_vertex:Md,begin_vertex:bd,beginnormal_vertex:wd,bsdfs:Td,iridescence_fragment:Ed,bumpmap_pars_fragment:Ad,clipping_planes_fragment:Rd,clipping_planes_pars_fragment:Cd,clipping_planes_pars_vertex:Pd,clipping_planes_vertex:Id,color_fragment:Ld,color_pars_fragment:Dd,color_pars_vertex:Nd,color_vertex:Fd,common:Ud,defaultnormal_vertex:Od,displacementmap_pars_vertex:kd,displacementmap_vertex:Bd,emissivemap_fragment:zd,emissivemap_pars_fragment:Gd,colorspace_fragment:Hd,colorspace_pars_fragment:Vd,envmap_fragment:Wd,envmap_common_pars_fragment:Xd,envmap_pars_fragment:qd,envmap_pars_vertex:Yd,envmap_physical_pars_fragment:sf,envmap_vertex:Kd,fog_vertex:Zd,fog_pars_vertex:Jd,fog_fragment:$d,fog_pars_fragment:Qd,gradientmap_pars_fragment:jd,lightmap_pars_fragment:ef,lights_lambert_fragment:tf,lights_lambert_pars_fragment:nf,lights_pars_begin:rf,lights_toon_fragment:af,lights_toon_pars_fragment:of,lights_phong_fragment:lf,lights_phong_pars_fragment:cf,lights_physical_fragment:hf,lights_physical_pars_fragment:uf,lights_fragment_begin:df,lights_fragment_maps:ff,lights_fragment_end:pf,lightprobes_pars_fragment:mf,logdepthbuf_fragment:gf,logdepthbuf_pars_fragment:_f,logdepthbuf_pars_vertex:xf,logdepthbuf_vertex:vf,map_fragment:yf,map_pars_fragment:Sf,map_particle_fragment:Mf,map_particle_pars_fragment:bf,metalnessmap_fragment:wf,metalnessmap_pars_fragment:Tf,morphinstance_vertex:Ef,morphcolor_vertex:Af,morphnormal_vertex:Rf,morphtarget_pars_vertex:Cf,morphtarget_vertex:Pf,normal_fragment_begin:If,normal_fragment_maps:Lf,normal_pars_fragment:Df,normal_pars_vertex:Nf,normal_vertex:Ff,normalmap_pars_fragment:Uf,clearcoat_normal_fragment_begin:Of,clearcoat_normal_fragment_maps:kf,clearcoat_pars_fragment:Bf,iridescence_pars_fragment:zf,opaque_fragment:Gf,packing:Hf,premultiplied_alpha_fragment:Vf,project_vertex:Wf,dithering_fragment:Xf,dithering_pars_fragment:qf,roughnessmap_fragment:Yf,roughnessmap_pars_fragment:Kf,shadowmap_pars_fragment:Zf,shadowmap_pars_vertex:Jf,shadowmap_vertex:$f,shadowmask_pars_fragment:Qf,skinbase_vertex:jf,skinning_pars_vertex:ep,skinning_vertex:tp,skinnormal_vertex:np,specularmap_fragment:ip,specularmap_pars_fragment:rp,tonemapping_fragment:sp,tonemapping_pars_fragment:ap,transmission_fragment:op,transmission_pars_fragment:lp,uv_pars_fragment:cp,uv_pars_vertex:hp,uv_vertex:up,worldpos_vertex:dp,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},be={common:{diffuse:{value:new Be(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xe},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xe}},envmap:{envMap:{value:null},envMapRotation:{value:new Xe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xe},normalScale:{value:new se(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Be(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Be(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0},uvTransform:{value:new Xe}},sprite:{diffuse:{value:new Be(16777215)},opacity:{value:1},center:{value:new se(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xe},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0}}},Bn={basic:{uniforms:sn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:sn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new Be(0)},envMapIntensity:{value:1}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:sn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new Be(0)},specular:{value:new Be(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:sn([be.common,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.roughnessmap,be.metalnessmap,be.fog,be.lights,{emissive:{value:new Be(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:sn([be.common,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.gradientmap,be.fog,be.lights,{emissive:{value:new Be(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:sn([be.common,be.bumpmap,be.normalmap,be.displacementmap,be.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:sn([be.points,be.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:sn([be.common,be.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:sn([be.common,be.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:sn([be.common,be.bumpmap,be.normalmap,be.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:sn([be.sprite,be.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Xe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xe}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distance:{uniforms:sn([be.common,be.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distance_vert,fragmentShader:Qe.distance_frag},shadow:{uniforms:sn([be.lights,be.fog,{color:{value:new Be(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};Bn.physical={uniforms:sn([Bn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xe},clearcoatNormalScale:{value:new se(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Xe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xe},sheen:{value:0},sheenColor:{value:new Be(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xe},transmissionSamplerSize:{value:new se},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xe},attenuationDistance:{value:0},attenuationColor:{value:new Be(0)},specularColor:{value:new Be(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xe},anisotropyVector:{value:new se},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xe}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};const Ws={r:0,b:0,g:0},fp=new qe,ic=new Xe;ic.set(-1,0,0,0,1,0,0,0,1);function pp(i,e,t,n,r,s){const a=new Be(0);let o=r===!0?0:1,l,c,h=null,u=0,d=null;function f(y){let v=y.isScene===!0?y.background:null;if(v&&v.isTexture){const M=y.backgroundBlurriness>0;v=e.get(v,M)}return v}function p(y){let v=!1;const M=f(y);M===null?m(a,o):M&&M.isColor&&(m(M,1),v=!0);const E=i.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,s):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(i.autoClear||v)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(y,v){const M=f(v);M&&M.isCubeTexture?(c===void 0&&(c=new kt(new Pn(1,1,1),new Zn({name:"BackgroundCubeMaterial",uniforms:rr(Bn.backgroundCube.uniforms),vertexShader:Bn.backgroundCube.vertexShader,fragmentShader:Bn.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,S,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(fp.makeRotationFromEuler(v.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(ic),c.material.toneMapped=at.getTransfer(M.colorSpace)!==_t,(h!==M||u!==M.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,d=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new kt(new xn(2,2),new Zn({name:"BackgroundMaterial",uniforms:rr(Bn.background.uniforms),vertexShader:Bn.background.vertexShader,fragmentShader:Bn.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=at.getTransfer(M.colorSpace)!==_t,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,d=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function m(y,v){y.getRGB(Ws,Wl(i)),t.buffers.color.setClear(Ws.r,Ws.g,Ws.b,v,s)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,v=1){a.set(y),o=v,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,m(a,o)},render:p,addToRenderList:x,dispose:g}}function mp(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=d(null);let s=r,a=!1;function o(C,L,B,I,U){let k=!1;const z=u(C,I,B,L);s!==z&&(s=z,c(s.object)),k=f(C,I,B,U),k&&p(C,I,B,U),U!==null&&e.update(U,i.ELEMENT_ARRAY_BUFFER),(k||a)&&(a=!1,M(C,L,B,I),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function l(){return i.createVertexArray()}function c(C){return i.bindVertexArray(C)}function h(C){return i.deleteVertexArray(C)}function u(C,L,B,I){const U=I.wireframe===!0;let k=n[L.id];k===void 0&&(k={},n[L.id]=k);const z=C.isInstancedMesh===!0?C.id:0;let K=k[z];K===void 0&&(K={},k[z]=K);let G=K[B.id];G===void 0&&(G={},K[B.id]=G);let H=G[U];return H===void 0&&(H=d(l()),G[U]=H),H}function d(C){const L=[],B=[],I=[];for(let U=0;U<t;U++)L[U]=0,B[U]=0,I[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:B,attributeDivisors:I,object:C,attributes:{},index:null}}function f(C,L,B,I){const U=s.attributes,k=L.attributes;let z=0;const K=B.getAttributes();for(const G in K)if(K[G].location>=0){const Z=U[G];let ae=k[G];if(ae===void 0&&(G==="instanceMatrix"&&C.instanceMatrix&&(ae=C.instanceMatrix),G==="instanceColor"&&C.instanceColor&&(ae=C.instanceColor)),Z===void 0||Z.attribute!==ae||ae&&Z.data!==ae.data)return!0;z++}return s.attributesNum!==z||s.index!==I}function p(C,L,B,I){const U={},k=L.attributes;let z=0;const K=B.getAttributes();for(const G in K)if(K[G].location>=0){let Z=k[G];Z===void 0&&(G==="instanceMatrix"&&C.instanceMatrix&&(Z=C.instanceMatrix),G==="instanceColor"&&C.instanceColor&&(Z=C.instanceColor));const ae={};ae.attribute=Z,Z&&Z.data&&(ae.data=Z.data),U[G]=ae,z++}s.attributes=U,s.attributesNum=z,s.index=I}function x(){const C=s.newAttributes;for(let L=0,B=C.length;L<B;L++)C[L]=0}function m(C){g(C,0)}function g(C,L){const B=s.newAttributes,I=s.enabledAttributes,U=s.attributeDivisors;B[C]=1,I[C]===0&&(i.enableVertexAttribArray(C),I[C]=1),U[C]!==L&&(i.vertexAttribDivisor(C,L),U[C]=L)}function y(){const C=s.newAttributes,L=s.enabledAttributes;for(let B=0,I=L.length;B<I;B++)L[B]!==C[B]&&(i.disableVertexAttribArray(B),L[B]=0)}function v(C,L,B,I,U,k,z){z===!0?i.vertexAttribIPointer(C,L,B,U,k):i.vertexAttribPointer(C,L,B,I,U,k)}function M(C,L,B,I){x();const U=I.attributes,k=B.getAttributes(),z=L.defaultAttributeValues;for(const K in k){const G=k[K];if(G.location>=0){let H=U[K];if(H===void 0&&(K==="instanceMatrix"&&C.instanceMatrix&&(H=C.instanceMatrix),K==="instanceColor"&&C.instanceColor&&(H=C.instanceColor)),H!==void 0){const Z=H.normalized,ae=H.itemSize,Ee=e.get(H);if(Ee===void 0)continue;const q=Ee.buffer,ie=Ee.type,xe=Ee.bytesPerElement,ue=ie===i.INT||ie===i.UNSIGNED_INT||H.gpuType===1013;if(H.isInterleavedBufferAttribute){const pe=H.data,Ne=pe.isInterleavedBuffer===!0?pe.stride:pe.itemSize,gt=H.offset;if(pe.isInstancedInterleavedBuffer||pe.isInstancedBufferAttribute){for(let Ue=0;Ue<G.locationSize;Ue++)g(G.location+Ue,pe.meshPerAttribute);C.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=pe.meshPerAttribute*pe.count)}else for(let Ue=0;Ue<G.locationSize;Ue++)m(G.location+Ue);i.bindBuffer(i.ARRAY_BUFFER,q);for(let Ue=0;Ue<G.locationSize;Ue++)v(G.location+Ue,ae/G.locationSize,ie,Z,Ne*xe,(gt+ae/G.locationSize*Ue)*xe,ue)}else{if(H.isInstancedBufferAttribute){for(let pe=0;pe<G.locationSize;pe++)g(G.location+pe,H.meshPerAttribute);C.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let pe=0;pe<G.locationSize;pe++)m(G.location+pe);i.bindBuffer(i.ARRAY_BUFFER,q);for(let pe=0;pe<G.locationSize;pe++)v(G.location+pe,ae/G.locationSize,ie,Z,ae*xe,ae/G.locationSize*pe*xe,ue)}}else if(z!==void 0){const Z=z[K];if(Z!==void 0)switch(Z.length){case 2:i.vertexAttrib2fv(G.location,Z);break;case 3:i.vertexAttrib3fv(G.location,Z);break;case 4:i.vertexAttrib4fv(G.location,Z);break;default:i.vertexAttrib1fv(G.location,Z)}}}}y()}function E(){R();for(const C in n){const L=n[C];for(const B in L){const I=L[B];for(const U in I){const k=I[U];for(const z in k)h(k[z].object),delete k[z];delete I[U]}}delete n[C]}}function S(C){if(n[C.id]===void 0)return;const L=n[C.id];for(const B in L){const I=L[B];for(const U in I){const k=I[U];for(const z in k)h(k[z].object),delete k[z];delete I[U]}}delete n[C.id]}function _(C){for(const L in n){const B=n[L];for(const I in B){const U=B[I];if(U[C.id]===void 0)continue;const k=U[C.id];for(const z in k)h(k[z].object),delete k[z];delete U[C.id]}}}function b(C){for(const L in n){const B=n[L],I=C.isInstancedMesh===!0?C.id:0,U=B[I];if(U!==void 0){for(const k in U){const z=U[k];for(const K in z)h(z[K].object),delete z[K];delete U[k]}delete B[I],Object.keys(B).length===0&&delete n[L]}}}function R(){A(),a=!0,s!==r&&(s=r,c(s.object))}function A(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:R,resetDefaultState:A,dispose:E,releaseStatesOfGeometry:S,releaseStatesOfObject:b,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function gp(i,e,t){let n;function r(l){n=l}function s(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,n,1)}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function _p(i,e,t,n){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const _=e.get("EXT_texture_filter_anisotropic");r=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(_){return!(_!==1023&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){const b=_===1016&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==1009&&_!==1015&&!b&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(He("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&He("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),S=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:v,maxFragmentUniforms:M,maxSamples:E,samples:S}}function xp(i){const e=this;let t=null,n=0,r=!1,s=!1;const a=new li,o=new Xe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||r;return r=d,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){const p=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,g=i.get(u);if(!r||p===null||p.length===0||s&&!m)s?h(null):c();else{const y=s?0:n,v=y*4;let M=g.clippingState||null;l.value=M,M=h(p,d,v,f);for(let E=0;E!==v;++E)M[E]=t[E];g.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,p){const x=u!==null?u.length:0;let m=null;if(x!==0){if(m=l.value,p!==!0||m===null){const g=f+x*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let v=0,M=f;v!==x;++v,M+=4)a.copy(u[v]).applyMatrix4(y,o),a.normal.toArray(m,M),m[M+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}class io extends Nn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new bl(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Pn(5,5,5),s=new Zn({name:"CubemapFromEquirect",uniforms:rr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});s.uniforms.tEquirect.value=t;const a=new kt(r,s),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=1006),new no(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,r);e.setRenderTarget(s)}}const rc=256,vp=3,yp=20,sc=256,ac=16,Sp=3,Mp=new D,bp=new Be;class Xs{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new no(1,10,null),this._boxMesh=new kt(new Pn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,s={}){const{size:a=256,position:o=Mp}=s,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,x=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(e.background=l.getClearColor(bp));const m=new no(n,r,h);return m.position.copy(o),m.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,e.background=x,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=cc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=lc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(rc,Vo(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?rc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=oc(e,!1,!1),n=Math.log2(e)-vp;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=oc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){const r=this._boxMesh,s=this._cubeCamera;r.material=n,s.renderTarget=e,s.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),s.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=cc()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=lc()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=wp(),this._integrationMaterial=Tp());const t=this._cubeSize,n=e.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;const s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/ac);for(let a=0;a<=n;a++){const o=Xs.lodToRoughness(a,n);if(a>n-Sp)s.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(sc*Math.pow(o,4)))+.5:0;r.roughness.value=o,r.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Ep());const n=this._blurMaterial,r=n.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(s,0,n)}}function oc(i,e,t){return new io(i,{minFilter:1008,generateMipmaps:e,type:1016,colorSpace:os,depthBuffer:t})}function Xr(i,e,t){return new Zn({name:i,uniforms:e,vertexShader:Qe.cube_vert,fragmentShader:t,side:1,blending:0,depthTest:!1,depthWrite:!1})}function wp(){return Xr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${sc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Tp(){return Xr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ac}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ep(){return Xr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${yp}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function lc(){return Xr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function cc(){return Xr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Ap(i){let e=new WeakMap,t=new WeakMap,n=null;function r(d,f=!1){return d==null?null:f?a(d):s(d)}function s(d){if(d&&d.isTexture){const f=d.mapping;if(f===303||f===304)if(e.has(d)){const p=e.get(d).texture;return o(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const x=new io(p.height);return x.fromEquirectangularTexture(i,d),e.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,p=f===303||f===304,x=f===301||f===302;if(p||x){let m=t.get(d);const g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Xs(i)),m=p?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),m.texture;if(m!==void 0)return m.texture;{const y=d.image;return p&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new Xs(i)),m=p?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function o(d,f){return f===303?d.mapping=301:f===304&&(d.mapping=302),d}function l(d){let f=0;const p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function c(d){const f=d.target;f.removeEventListener("dispose",c);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(d){const f=d.target;f.removeEventListener("dispose",h);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:r,dispose:u}}function Rp(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const r=i.getExtension(n);return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const r=t(n);return r===null&&us("WebGLRenderer: "+n+" extension not supported."),r}}}function Cp(i,e,t,n){const r={},s=new WeakMap,a=new FinalizationRegistry(p=>delete r[p]);function o(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(const m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete r[p.id],a.unregister(p);const x=s.get(p);x&&(e.remove(x),s.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,x){return r[x.id]!==void 0||(x.addEventListener("dispose",o),r[x.id]=new WeakRef(x),a.register(x,x.id,x),t.memory.geometries++),x}function h(p){const x=p.attributes;for(const m in x)e.update(x[m],i.ARRAY_BUFFER)}function u(p){const x=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const y=x!==null?x.array.length:m.array.length/3-1,v=m.count>=65535?sl:rl,M=new v(Math.ceil(y/3)*6,1),E=M.array;if(x!==null){const _=x.array;g=x.version;for(let b=0,R=0;b<y;b+=3){const A=_[b+0],C=_[b+1],L=_[b+2];E[R++]=A,E[R++]=C,E[R++]=C,E[R++]=L,E[R++]=L,E[R++]=A}}else{g=m.version;for(let _=0,b=0;_<y;_+=3){const R=_+0,A=_+1,C=_+2;E[b++]=R,E[b++]=A,E[b++]=A,E[b++]=C,E[b++]=C,E[b++]=R}}M.version=g;const S=s.get(p);S&&e.remove(S),s.set(p,M)}function d(p){const x=s.get(p);if(x){const m=p.index;m!==null&&x.version<m.version&&u(p)}else u(p);return s.get(p)}function f(){for(const p in r){const x=r[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Pp(i,e,t){let n;function r(u){n=u}let s,a;function o(u){s=u.type,a=u.bytesPerElement}function l(u,d){i.drawElements(n,d,s,u*a),t.update(d,n,1)}function c(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,s,u*a,f),t.update(d,n,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,s,u,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];t.update(x,n,1)}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Ip(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(s/3);break;case i.LINES:t.lines+=o*(s/2);break;case i.LINE_STRIP:t.lines+=o*(s-1);break;case i.LINE_LOOP:t.lines+=o*s;break;case i.POINTS:t.points+=o*s;break;default:ut("WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:n}}function Lp(i,e,t){const n=new WeakMap,r=new ft;function s(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let R=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",R)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[];let v=0;f===!0&&(v=1),p===!0&&(v=2),x===!0&&(v=3);let M=o.attributes.position.count*v,E=1;M>e.maxTextureSize&&(E=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);const S=new Float32Array(M*E*4*u),_=new Yo(S,M,E,u);_.type=1015,_.needsUpdate=!0;const b=v*4;for(let A=0;A<u;A++){const C=m[A],L=g[A],B=y[A],I=M*E*4*A;for(let U=0;U<C.count;U++){const k=U*b;f===!0&&(r.fromBufferAttribute(C,U),S[I+k+0]=r.x,S[I+k+1]=r.y,S[I+k+2]=r.z,S[I+k+3]=0),p===!0&&(r.fromBufferAttribute(L,U),S[I+k+4]=r.x,S[I+k+5]=r.y,S[I+k+6]=r.z,S[I+k+7]=0),x===!0&&(r.fromBufferAttribute(B,U),S[I+k+8]=r.x,S[I+k+9]=r.y,S[I+k+10]=r.z,S[I+k+11]=B.itemSize===4?r.w:1)}}d={count:u,texture:_,size:new se(M,E)},n.set(o,d),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];const p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:s}}function Dp(i,e,t,n,r){let s=new WeakMap;function a(c){const h=r.render.frame,u=c.geometry,d=e.get(c,u);if(s.get(d)!==h&&(e.update(d),s.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){const f=c.skeleton;s.get(f)!==h&&(f.update(),s.set(f,h))}return d}function o(){s=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const Np={1:"LINEAR_TONE_MAPPING",2:"REINHARD_TONE_MAPPING",3:"CINEON_TONE_MAPPING",4:"ACES_FILMIC_TONE_MAPPING",6:"AGX_TONE_MAPPING",7:"NEUTRAL_TONE_MAPPING",5:"CUSTOM_TONE_MAPPING"};function Fp(i,e,t,n,r,s){const a=new Nn(e,t,{type:i,depthBuffer:r,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new Tt;h.setAttribute("position",new Ye([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ye([0,2,0,0,2,0],2));const u=new Xl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new kt(h,u),f=new to(-1,1,1,-1,0,1);let p=null,x=null,m=!1,g,y=null,v=[],M=!1;this.setSize=function(E,S){a.setSize(E,S),o!==null&&o.setSize(E,S),l!==null&&l.setSize(E,S);for(let _=0;_<v.length;_++){const b=v[_];b.setSize&&b.setSize(E,S)}},this.setEffects=function(E){v=E,M=v.length>0&&v[0].isRenderPass===!0;const S=a.width,_=a.height;v.length>0&&o===null&&(o=new Nn(S,_,{type:1016,depthBuffer:!1,stencilBuffer:!1}),l=new Nn(S,_,{type:1016,depthBuffer:!1,stencilBuffer:!1}));const b=r===!0&&v.some(R=>R.needsDepthTexture===!0);b!==(a.depthTexture!==null)&&(b===!0&&c===null&&(c=new ji(S,_),s===!0&&(c.format=1027,c.type=1020)),a.dispose(),a.depthTexture=b?c:null,a.resolveDepthBuffer=b,a.storeMultisampledDepthBuffer=b);for(let R=0;R<v.length;R++){const A=v[R];A.setSize&&A.setSize(S,_),b&&A.needsDepthTexture===!0&&A.setDepthTexture&&A.setDepthTexture(c)}},this.begin=function(E,S){if(m||E.toneMapping===0&&v.length===0)return!1;if(y=S,S!==null){const _=S.width,b=S.height;(a.width!==_||a.height!==b)&&this.setSize(_,b)}return M===!1&&E.setRenderTarget(a),g=E.toneMapping,E.toneMapping=0,!0},this.hasRenderPass=function(){return M},this.end=function(E,S){E.toneMapping=g,m=!0;let _=a,b=o;for(let R=0;R<v.length;R++){const A=v[R];A.enabled!==!1&&(A.render(E,b,_,S),A.needsSwap!==!1&&(_=b,b=b===o?l:o))}if(p!==E.outputColorSpace||x!==E.toneMapping){p=E.outputColorSpace,x=E.toneMapping,u.defines={},at.getTransfer(p)===_t&&(u.defines.SRGB_TRANSFER="");const R=Np[x];R&&(u.defines[R]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,E.setRenderTarget(y),E.render(d,f),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}const hc=new Wt,uc=new ji(1,1),dc=new wl(1),fc=new Yo,pc=new tu,mc=new bl,gc=[],_c=[],xc=new Float32Array(16),vc=new Float32Array(9),yc=new Float32Array(4);function or(i,e,t){const n=i[0];if(n<=0||n>0)return i;const r=e*t;let s=gc[r];if(s===void 0&&(s=new Float32Array(r),gc[r]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(s,o)}return s}function Bt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function zt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function qs(i,e){let t=_c[e];t===void 0&&(t=new Int32Array(e),_c[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Up(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Op(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;i.uniform2fv(this.addr,e),zt(t,e)}}function kp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Bt(t,e))return;i.uniform3fv(this.addr,e),zt(t,e)}}function Bp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;i.uniform4fv(this.addr,e),zt(t,e)}}function zp(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Bt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),zt(t,e)}else{if(Bt(t,n))return;yc.set(n),i.uniformMatrix2fv(this.addr,!1,yc),zt(t,n)}}function Gp(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Bt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),zt(t,e)}else{if(Bt(t,n))return;vc.set(n),i.uniformMatrix3fv(this.addr,!1,vc),zt(t,n)}}function Hp(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Bt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),zt(t,e)}else{if(Bt(t,n))return;xc.set(n),i.uniformMatrix4fv(this.addr,!1,xc),zt(t,n)}}function Vp(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Wp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;i.uniform2iv(this.addr,e),zt(t,e)}}function Xp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bt(t,e))return;i.uniform3iv(this.addr,e),zt(t,e)}}function qp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;i.uniform4iv(this.addr,e),zt(t,e)}}function Yp(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Kp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;i.uniform2uiv(this.addr,e),zt(t,e)}}function Zp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bt(t,e))return;i.uniform3uiv(this.addr,e),zt(t,e)}}function Jp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;i.uniform4uiv(this.addr,e),zt(t,e)}}function Ys(i){return i.version===0&&(i.compareFunction=519,i.needsUpdate=!0),i}function $p(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?s=Ys(uc):s=hc,t.setTexture2D(e||s,r)}function Qp(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||pc,r)}function jp(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_CUBE_SHADOW?s=Ys(dc):s=mc,t.setTextureCube(e||s,r)}function em(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||fc,r)}function tm(i){switch(i){case 5126:return Up;case 35664:return Op;case 35665:return kp;case 35666:return Bp;case 35674:return zp;case 35675:return Gp;case 35676:return Hp;case 5124:case 35670:return Vp;case 35667:case 35671:return Wp;case 35668:case 35672:return Xp;case 35669:case 35673:return qp;case 5125:return Yp;case 36294:return Kp;case 36295:return Zp;case 36296:return Jp;case 35678:case 36198:case 36298:case 36306:case 35682:return $p;case 35679:case 36299:case 36307:return Qp;case 35680:case 36300:case 36308:case 36293:return jp;case 36289:case 36303:case 36311:case 36292:return em}}function nm(i,e){i.uniform1fv(this.addr,e)}function im(i,e){const t=or(e,this.size,2);i.uniform2fv(this.addr,t)}function rm(i,e){const t=or(e,this.size,3);i.uniform3fv(this.addr,t)}function sm(i,e){const t=or(e,this.size,4);i.uniform4fv(this.addr,t)}function am(i,e){const t=or(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function om(i,e){const t=or(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function lm(i,e){const t=or(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function cm(i,e){i.uniform1iv(this.addr,e)}function hm(i,e){i.uniform2iv(this.addr,e)}function um(i,e){i.uniform3iv(this.addr,e)}function dm(i,e){i.uniform4iv(this.addr,e)}function fm(i,e){i.uniform1uiv(this.addr,e)}function pm(i,e){i.uniform2uiv(this.addr,e)}function mm(i,e){i.uniform3uiv(this.addr,e)}function gm(i,e){i.uniform4uiv(this.addr,e)}function _m(i,e,t){const n=this.cache,r=e.length,s=qs(t,r);Bt(n,s)||(i.uniform1iv(this.addr,s),zt(n,s));let a;this.type===i.SAMPLER_2D_SHADOW?a=Ys(uc):a=hc;for(let o=0;o!==r;++o)t.setTexture2D(e[o]||a,s[o])}function xm(i,e,t){const n=this.cache,r=e.length,s=qs(t,r);Bt(n,s)||(i.uniform1iv(this.addr,s),zt(n,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||pc,s[a])}function vm(i,e,t){const n=this.cache,r=e.length,s=qs(t,r);Bt(n,s)||(i.uniform1iv(this.addr,s),zt(n,s));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Ys(dc):a=mc;for(let o=0;o!==r;++o)t.setTextureCube(e[o]||a,s[o])}function ym(i,e,t){const n=this.cache,r=e.length,s=qs(t,r);Bt(n,s)||(i.uniform1iv(this.addr,s),zt(n,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||fc,s[a])}function Sm(i){switch(i){case 5126:return nm;case 35664:return im;case 35665:return rm;case 35666:return sm;case 35674:return am;case 35675:return om;case 35676:return lm;case 5124:case 35670:return cm;case 35667:case 35671:return hm;case 35668:case 35672:return um;case 35669:case 35673:return dm;case 5125:return fm;case 36294:return pm;case 36295:return mm;case 36296:return gm;case 35678:case 36198:case 36298:case 36306:case 35682:return _m;case 35679:case 36299:case 36307:return xm;case 35680:case 36300:case 36308:case 36293:return vm;case 36289:case 36303:case 36311:case 36292:return ym}}class Mm{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=tm(t.type)}}class bm{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Sm(t.type)}}class wm{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(e,t[o.id],n)}}}const ro=/(\w+)(\])?(\[|\.)?/g;function Sc(i,e){i.seq.push(e),i.map[e.id]=e}function Tm(i,e,t){const n=i.name,r=n.length;for(ro.lastIndex=0;;){const s=ro.exec(n),a=ro.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){Sc(t,c===void 0?new Mm(o,i,e):new bm(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new wm(o),Sc(t,u)),t=u}}}class Ks{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Tm(o,l,this)}const r=[],s=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(a):s.push(a);r.length>0&&(this.seq=r.concat(s))}setValue(e,t,n,r){const s=this.map[t];s!==void 0&&s.setValue(e,n,r)}setOptional(e,t,n){const r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let s=0,a=t.length;s!==a;++s){const o=t[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,r)}}static seqWithValue(e,t){const n=[];for(let r=0,s=e.length;r!==s;++r){const a=e[r];a.id in t&&n.push(a)}return n}}function Mc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Em=37297;let Am=0;function Rm(i,e){const t=i.split(`
`),n=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const bc=new Xe;function Cm(i){at._getMatrix(bc,at.workingColorSpace,i);const e=`mat3( ${bc.elements.map(t=>t.toFixed(4))} )`;switch(at.getTransfer(i)){case ls:return[e,"LinearTransferOETF"];case _t:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function wc(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=(i.getShaderInfoLog(e)||"").trim();if(n&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+Rm(i.getShaderSource(e),o)}else return s}function Pm(i,e){const t=Cm(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Im={1:"Linear",2:"Reinhard",3:"Cineon",4:"ACESFilmic",6:"AgX",7:"Neutral",5:"Custom"};function Lm(i,e){const t=Im[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Zs=new D;function Dm(){at.getLuminanceCoefficients(Zs);const i=Zs.x.toFixed(4),e=Zs.y.toFixed(4),t=Zs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Nm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(qr).join(`
`)}function Fm(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Um(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){const s=i.getActiveAttrib(e,r),a=s.name;let o=1;s.type===i.FLOAT_MAT2&&(o=2),s.type===i.FLOAT_MAT3&&(o=3),s.type===i.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function qr(i){return i!==""}function Tc(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Ec(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Om=/^[ \t]*#include +<([\w\d./]+)>/gm;function so(i){return i.replace(Om,km)}function km(i,e){const t=Qe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return so(t)}const Bm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ac(i){return i.replace(Bm,zm)}function zm(i,e,t,n){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Rc(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const Gm={1:"SHADOWMAP_TYPE_PCF",3:"SHADOWMAP_TYPE_VSM"};function Hm(i){return Gm[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Vm={302:"ENVMAP_MODE_REFRACTION"};function Wm(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Vm[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Xm={0:"ENVMAP_BLENDING_MULTIPLY",1:"ENVMAP_BLENDING_MIX",2:"ENVMAP_BLENDING_ADD"};function qm(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Xm[i.combine]||"ENVMAP_BLENDING_NONE"}function Ym(i,e,t,n){const r=i.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=Hm(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Wm(t),u=qm(t),d=Nm(t),f=Fm(s),p=r.createProgram();let x,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(qr).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(qr).join(`
`),m.length>0&&(m+=`
`)):(x=[Rc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(qr).join(`
`),m=[Rc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==0?"#define TONE_MAPPING":"",t.toneMapping!==0?Qe.tonemapping_pars_fragment:"",t.toneMapping!==0?Lm("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,Pm("linearToOutputTexel",t.outputColorSpace),Dm(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(qr).join(`
`)),a=so(a),a=Tc(a,t),a=Ec(a,t),o=so(o),o=Tc(o,t),o=Ec(o,t),a=Ac(a),o=Ac(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",t.glslVersion===ha?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ha?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=g+x+a,v=g+m+o,M=Mc(r,r.VERTEX_SHADER,y),E=Mc(r,r.FRAGMENT_SHADER,v);r.attachShader(p,M),r.attachShader(p,E),t.index0AttributeName!==void 0?r.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(p,0,"position"),r.linkProgram(p);function S(A){if(i.debug.checkShaderErrors){const C=r.getProgramInfoLog(p)||"",L=r.getShaderInfoLog(M)||"",B=r.getShaderInfoLog(E)||"",I=C.trim(),U=L.trim(),k=B.trim();let z=!0,K=!0;if(r.getProgramParameter(p,r.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,p,M,E);else{const G=wc(r,M,"vertex"),H=wc(r,E,"fragment");ut("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(p,r.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+I+`
`+G+`
`+H)}else I!==""?He("WebGLProgram: Program Info Log:",I):(U===""||k==="")&&(K=!1);K&&(A.diagnostics={runnable:z,programLog:I,vertexShader:{log:U,prefix:x},fragmentShader:{log:k,prefix:m}})}r.deleteShader(M),r.deleteShader(E),_=new Ks(r,p),b=Um(r,p)}let _;this.getUniforms=function(){return _===void 0&&S(this),_};let b;this.getAttributes=function(){return b===void 0&&S(this),b};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=r.getProgramParameter(p,Em)),R},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Am++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=E,this}let Km=0;class Zm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Jm(e),t.set(e,n)),n}}class Jm{constructor(e){this.id=Km++,this.code=e,this.usedTimes=0}}function $m(i){return i===1030||i===37490||i===36285}function Qm(i,e,t,n,r,s){const a=new Jo,o=new Zm,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,b,R,A,C,L){const B=A.fog,I=C.geometry,U=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,k=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,z=e.get(_.envMap||U,k),K=d[_.type];let G=n.precision;_.precision!==null&&(G=n.getMaxPrecision(_.precision),G!==_.precision&&He("WebGLProgram.getParameters:",_.precision,"not supported, using",G,"instead."));const H=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,Z=H!==void 0?H.length:0;let ae=0;I.morphAttributes.position!==void 0&&(ae=1),I.morphAttributes.normal!==void 0&&(ae=2),I.morphAttributes.color!==void 0&&(ae=3);let Ee,q,ie,xe;if(K){const we=Bn[K];Ee=we.vertexShader,q=we.fragmentShader}else{Ee=_.vertexShader,q=_.fragmentShader;const we=o.getVertexShaderStage(_),xt=o.getFragmentShaderStage(_);o.update(_,we,xt),ie=we.id,xe=xt.id}const ue=i.getRenderTarget(),pe=i.state.buffers.depth.getReversed(),Ne=C.isInstancedMesh===!0,gt=C.isBatchedMesh===!0,Ue=!!_.map,Ve=!!_.matcap,Ze=!!z,te=Ze&&z.isPMREMTexture===!0,le=!!_.aoMap,re=!!_.lightMap,Ae=!!_.bumpMap&&_.wireframe===!1,Me=!!_.normalMap,Je=!!_.displacementMap,Fe=!!_.emissiveMap,nt=!!_.metalnessMap,it=!!_.roughnessMap,pt=_.anisotropy>0,O=_.clearcoat>0,Ft=_.diffuseRoughness>0,tt=_.dispersion>0,vt=_.retroreflectivity>0,ve=_.iridescence>0,Ct=_.sheen>0,Ge=_.transmission>0,We=pt&&!!_.anisotropyMap,P=O&&!!_.clearcoatMap,w=O&&!!_.clearcoatNormalMap,W=O&&!!_.clearcoatRoughnessMap,oe=Ft&&!!_.diffuseRoughnessMap,ne=ve&&!!_.iridescenceMap,de=ve&&!!_.iridescenceThicknessMap,ye=Ct&&!!_.sheenColorMap,Q=Ct&&!!_.sheenRoughnessMap,j=!!_.specularMap,me=!!_.specularColorMap,N=!!_.specularIntensityMap,ee=Ge&&!!_.transmissionMap,J=Ge&&!!_.thicknessMap,ge=!!_.gradientMap,he=!!_.alphaMap,fe=_.alphaTest>0,Oe=!!_.alphaHash,je=!!_.extensions;let ce=0;_.toneMapped&&(ue===null||ue.isXRRenderTarget===!0)&&(ce=i.toneMapping);const ze=te?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,$e={shaderID:K,shaderType:_.type,shaderName:_.name,vertexShader:Ee,fragmentShader:q,defines:_.defines,customVertexShaderID:ie,customFragmentShaderID:xe,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:G,batching:gt,batchingColor:gt&&C._colorsTexture!==null,instancing:Ne,instancingColor:Ne&&C.instanceColor!==null,instancingMorph:Ne&&C.morphTexture!==null,outputColorSpace:ue===null?i.outputColorSpace:ue.isXRRenderTarget===!0?ue.texture.colorSpace:at.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ue,matcap:Ve,envMap:Ze,envMapMode:Ze&&z.mapping,envMapPMREM:te,envMapMaxLod:te?ze.length-1:null,envMapSize:te?ze[0].width:null,aoMap:le,lightMap:re,bumpMap:Ae,normalMap:Me,displacementMap:Je,emissiveMap:Fe,normalMapObjectSpace:Me&&_.normalMapType===1,normalMapTangentSpace:Me&&_.normalMapType===0,packedNormalMap:Me&&_.normalMapType===0&&$m(_.normalMap.format),metalnessMap:nt,roughnessMap:it,anisotropy:pt,anisotropyMap:We,clearcoat:O,clearcoatMap:P,clearcoatNormalMap:w,clearcoatRoughnessMap:W,diffuseRoughness:Ft,diffuseRoughnessMap:oe,dispersion:tt,retroreflection:vt,iridescence:ve,iridescenceMap:ne,iridescenceThicknessMap:de,sheen:Ct,sheenColorMap:ye,sheenRoughnessMap:Q,specularMap:j,specularColorMap:me,specularIntensityMap:N,transmission:Ge,transmissionMap:ee,thicknessMap:J,gradientMap:ge,opaque:_.transparent===!1&&_.blending===1&&_.alphaToCoverage===!1,alphaMap:he,alphaTest:fe,alphaHash:Oe,combine:_.combine,mapUv:Ue&&f(_.map.channel),aoMapUv:le&&f(_.aoMap.channel),lightMapUv:re&&f(_.lightMap.channel),bumpMapUv:Ae&&f(_.bumpMap.channel),normalMapUv:Me&&f(_.normalMap.channel),displacementMapUv:Je&&f(_.displacementMap.channel),emissiveMapUv:Fe&&f(_.emissiveMap.channel),metalnessMapUv:nt&&f(_.metalnessMap.channel),roughnessMapUv:it&&f(_.roughnessMap.channel),anisotropyMapUv:We&&f(_.anisotropyMap.channel),clearcoatMapUv:P&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:w&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:oe&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:ne&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:de&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:Q&&f(_.sheenRoughnessMap.channel),specularMapUv:j&&f(_.specularMap.channel),specularColorMapUv:me&&f(_.specularColorMap.channel),specularIntensityMapUv:N&&f(_.specularIntensityMap.channel),transmissionMapUv:ee&&f(_.transmissionMap.channel),thicknessMapUv:J&&f(_.thicknessMap.channel),alphaMapUv:he&&f(_.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(Me||pt),vertexNormals:!!I.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!I.attributes.uv&&(Ue||he),fog:!!B,useFog:_.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||I.attributes.normal===void 0&&Me===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:pe,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:Z,morphTextureStride:ae,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:L.filter(we=>we.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:ce,decodeVideoTexture:Ue&&_.map.isVideoTexture===!0&&at.getTransfer(_.map.colorSpace)===_t,decodeVideoTextureEmissive:Fe&&_.emissiveMap.isVideoTexture===!0&&at.getTransfer(_.emissiveMap.colorSpace)===_t,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===2,flipSided:_.side===1,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:je&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(je&&_.extensions.multiDraw===!0||gt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return $e.vertexUv1s=l.has(1),$e.vertexUv2s=l.has(2),$e.vertexUv3s=l.has(3),l.clear(),$e}function x(_){const b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(const R in _.defines)b.push(R),b.push(_.defines[R]);return _.isRawShaderMaterial===!1&&(m(b,_),g(b,_),b.push(i.outputColorSpace)),b.push(_.customProgramCacheKey),b.join()}function m(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapPMREM),_.push(b.envMapMaxLod),_.push(b.envMapSize),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.diffuseRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbes),_.push(b.numLightProbeGrids),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function g(_,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function y(_){const b=d[_.type];let R;if(b){const A=Bn[b];R=td.clone(A.uniforms)}else R=_.uniforms;return R}function v(_,b){let R=h.get(b);return R!==void 0?++R.usedTimes:(R=new Ym(i,b,_,r),c.push(R),h.set(b,R)),R}function M(_){if(--_.usedTimes===0){const b=c.indexOf(_);c[b]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function E(_){o.remove(_)}function S(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:v,releaseProgram:M,releaseShaderCache:E,programs:c,dispose:S}}function jm(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function r(a,o,l){i.get(a)[o]=l}function s(){i=new WeakMap}return{has:e,get:t,remove:n,update:r,dispose:s}}function eg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Cc(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Pc(){const i=[];let e=0;const t=[],n=[],r=[];function s(){e=0,t.length=0,n.length=0,r.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,x,m,g){let y=i[e];return y===void 0?(y={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:g},i[e]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=p,y.materialVariant=a(d),y.groupOrder=x,y.renderOrder=d.renderOrder,y.z=m,y.group=g),e++,y}function l(d,f,p,x,m,g,y){y.reversedDepth===!0&&(m=-m);const v=o(d,f,p,x,m,g);p.transmission>0?n.push(v):p.transparent===!0?r.push(v):t.push(v)}function c(d,f,p,x,m,g){const y=o(d,f,p,x,m,g);p.transmission>0?n.unshift(y):p.transparent===!0?r.unshift(y):t.unshift(y)}function h(d,f){t.length>1&&t.sort(d||eg),n.length>1&&n.sort(f||Cc),r.length>1&&r.sort(f||Cc)}function u(){for(let d=e,f=i.length;d<f;d++){const p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:r,init:s,push:l,unshift:c,finish:u,sort:h}}function tg(){let i=new WeakMap;function e(n,r){const s=i.get(n);let a;return s===void 0?(a=new Pc,i.set(n,[a])):r>=s.length?(a=new Pc,s.push(a)):a=s[r],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function ng(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new D,color:new Be};break;case"SpotLight":t={position:new D,direction:new D,color:new Be,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Be,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Be,groundColor:new Be};break;case"RectAreaLight":t={color:new Be,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function ig(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let rg=0;function sg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function ag(i){const e=new ng,t=ig(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);const r=new D,s=new qe,a=new qe;function o(c){let h=0,u=0,d=0;for(let L=0;L<9;L++)n.probe[L].set(0,0,0);let f=0,p=0,x=0,m=0,g=0,y=0,v=0,M=0,E=0,S=0,_=0,b=0,R=0,A=0;c.sort(sg);for(let L=0,B=c.length;L<B;L++){const I=c[L],U=I.color,k=I.intensity,z=I.distance;let K=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===1030?K=I.shadow.map.texture:K=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=U.r*k,u+=U.g*k,d+=U.b*k;else if(I.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(I.sh.coefficients[G],k);A++}else if(I.isSunLight){const G=e.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const H=I.shadow,Z=t.get(I);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),n.sunShadow[p]=Z,n.sunShadowMap[p]=K;const ae=H.getViewportCount();for(let Ee=0;Ee<ae;Ee++)n.sunShadowMatrix[x+Ee]=H.getMatrix(Ee),n.sunShadowCascade[x+Ee]=H._cascadeData[Ee];x+=ae,p++}n.sun[f]=G,f++}else if(I.isDirectionalLight){const G=e.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const H=I.shadow,Z=t.get(I);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,n.directionalShadow[m]=Z,n.directionalShadowMap[m]=K,n.directionalShadowMatrix[m]=I.shadow.matrix,E++}n.directional[m]=G,m++}else if(I.isSpotLight){const G=e.get(I);G.position.setFromMatrixPosition(I.matrixWorld),G.color.copy(U).multiplyScalar(k),G.distance=z,G.coneCos=Math.cos(I.angle),G.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),G.decay=I.decay,n.spot[y]=G;const H=I.shadow;if(I.map&&(n.spotLightMap[b]=I.map,b++,H.updateMatrices(I),I.castShadow&&R++),n.spotLightMatrix[y]=H.matrix,I.castShadow){const Z=t.get(I);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,n.spotShadow[y]=Z,n.spotShadowMap[y]=K,_++}y++}else if(I.isRectAreaLight){const G=e.get(I);G.color.copy(U).multiplyScalar(k),G.halfWidth.set(I.width*.5,0,0),G.halfHeight.set(0,I.height*.5,0),n.rectArea[v]=G,v++}else if(I.isPointLight){const G=e.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),G.distance=I.distance,G.decay=I.decay,I.castShadow){const H=I.shadow,Z=t.get(I);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,Z.shadowCameraNear=H.camera.near,Z.shadowCameraFar=H.camera.far,n.pointShadow[g]=Z,n.pointShadowMap[g]=K,n.pointShadowMatrix[g]=I.shadow.matrix,S++}n.point[g]=G,g++}else if(I.isHemisphereLight){const G=e.get(I);G.skyColor.copy(I.color).multiplyScalar(k),G.groundColor.copy(I.groundColor).multiplyScalar(k),n.hemi[M]=G,M++}}v>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=be.LTC_FLOAT_1,n.rectAreaLTC2=be.LTC_FLOAT_2):(n.rectAreaLTC1=be.LTC_HALF_1,n.rectAreaLTC2=be.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const C=n.hash;(C.sunLength!==f||C.directionalLength!==m||C.pointLength!==g||C.spotLength!==y||C.rectAreaLength!==v||C.hemiLength!==M||C.numSunShadows!==p||C.numDirectionalShadows!==E||C.numPointShadows!==S||C.numSpotShadows!==_||C.numSpotMaps!==b||C.numLightProbes!==A)&&(n.sun.length=f,n.directional.length=m,n.spot.length=y,n.rectArea.length=v,n.point.length=g,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+b-R,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=A,C.sunLength=f,C.directionalLength=m,C.pointLength=g,C.spotLength=y,C.rectAreaLength=v,C.hemiLength=M,C.numSunShadows=p,C.numDirectionalShadows=E,C.numPointShadows=S,C.numSpotShadows=_,C.numSpotMaps=b,C.numLightProbes=A,n.version=rg++)}function l(c,h){let u=0,d=0,f=0,p=0,x=0,m=0;const g=h.matrixWorldInverse;for(let y=0,v=c.length;y<v;y++){const M=c[y];if(M.isSunLight){const E=n.sun[u];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(g),u++}else if(M.isDirectionalLight){const E=n.directional[d];E.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(g),d++}else if(M.isSpotLight){const E=n.spot[p];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(g),p++}else if(M.isRectAreaLight){const E=n.rectArea[x];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),a.identity(),s.copy(M.matrixWorld),s.premultiply(g),a.extractRotation(s),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),x++}else if(M.isPointLight){const E=n.point[f];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),f++}else if(M.isHemisphereLight){const E=n.hemi[m];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(g),m++}}}return{setup:o,setupView:l,state:n}}function Ic(i){const e=new ag(i),t=[],n=[],r=[];function s(u){h.camera=u,t.length=0,n.length=0,r.length=0}function a(u){u.isLightProbeGrid?r.push(u):t.push(u)}function o(u){n.push(u)}function l(){e.setup(t),r.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}const h={lightsArray:t,shadowsArray:n,lightProbeGridArray:r,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function og(i){let e=new WeakMap;function t(r,s=0){const a=e.get(r);let o;return a===void 0?(o=new Ic(i),e.set(r,[o])):s>=a.length?(o=new Ic(i),a.push(o)):o=a[s],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const lg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,cg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,hg=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],ug=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],Lc=new qe,Yr=new D,ao=new D;function dg(i,e,t){let n=new Ti;const r=new se,s=new se,a=new ft,o=new rd,l=new sd,c={},h=t.maxTextureSize,u={0:1,1:0,2:2},d=new Zn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new se},radius:{value:4}},vertexShader:lg,fragmentShader:cg}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new Tt;p.setAttribute("position",new nn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new kt(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let g=this.type;this.render=function(S,_,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;this.type===2&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=1);const R=i.getRenderTarget(),A=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),L=i.state;L.setBlending(0),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const B=g!==this.type;B&&_.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(U=>U.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,U=S.length;I<U;I++){const k=S[I],z=k.shadow;if(z===void 0){He("WebGLShadowMap:",k,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;r.copy(z.mapSize);const K=z.getFrameExtents();r.multiply(K),s.copy(z.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/K.x),r.x=s.x*K.x,z.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/K.y),r.y=s.y*K.y,z.mapSize.y=s.y));const G=i.state.buffers.depth.getReversed();if(z.camera._reversedDepth=G,z.map===null||B===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===3){if(k.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new Nn(r.x,r.y,{format:1030,type:1016,minFilter:1006,magFilter:1006,generateMipmaps:!1}),z.map.texture.name=k.name+".shadowMap",z.map.depthTexture=new ji(r.x,r.y,1015),z.map.depthTexture.name=k.name+".shadowMapDepth",z.map.depthTexture.format=1026,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=1003,z.map.depthTexture.magFilter=1003}else k.isPointLight?(z.map=new io(r.x),z.map.depthTexture=new wl(r.x,1014)):(z.map=new Nn(r.x,r.y),z.map.depthTexture=new ji(r.x,r.y,1014)),z.map.depthTexture.name=k.name+".shadowMap",z.map.depthTexture.format=1026,this.type===1?(z.map.depthTexture.compareFunction=G?518:515,z.map.depthTexture.minFilter=1006,z.map.depthTexture.magFilter=1006):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=1003,z.map.depthTexture.magFilter=1003);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==r.x||z.map.height!==r.y)&&z.map.setSize(r.x,r.y);const H=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();k.isPointLight!==!0&&z.updateMatrices(k,b);const Z=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:b.layers;for(let ae=0;ae<H;ae++){const Ee=z.getCamera(ae);if(k.isPointLight){const q=z.camera,ie=z.matrix,xe=k.distance||q.far;xe!==q.far&&(q.far=xe,q.updateProjectionMatrix()),Yr.setFromMatrixPosition(k.matrixWorld),q.position.copy(Yr),ao.copy(q.position),ao.add(hg[ae]),q.up.copy(ug[ae]),q.lookAt(ao),q.updateMatrixWorld(),ie.makeTranslation(-Yr.x,-Yr.y,-Yr.z),Lc.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),z._frustum.setFromProjectionMatrix(Lc,q.coordinateSystem,q.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)i.setRenderTarget(z.map,ae),i.clear();else{ae===0&&(i.setRenderTarget(z.map),i.clear());const q=z.getViewport(ae);a.set(s.x*q.x,s.y*q.y,s.x*q.z,s.y*q.w),L.viewport(a)}n=z.getFrustum(ae),M(_,b,Ee,k,Z,this.type)}z.isPointLightShadow!==!0&&this.type===3&&y(z,b),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(R,A,C)};function y(S,_){const b=e.update(x);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null?S.mapPass=new Nn(r.x,r.y,{format:1030,type:1016}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),d.uniforms.shadow_pass.value=S.map.depthTexture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(_,null,b,d,x,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value.set(S.map.width,S.map.height),f.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(_,null,b,f,x,null)}function v(S,_,b,R){let A=null;const C=b.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(C!==void 0)A=C;else if(A=b.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){const L=A.uuid,B=_.uuid;let I=c[L];I===void 0&&(I={},c[L]=I);let U=I[B];U===void 0&&(U=A.clone(),I[B]=U,_.addEventListener("dispose",E)),A=U}if(A.visible=_.visible,A.wireframe=_.wireframe,R===3?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:u[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,b.isPointLight===!0&&A.isMeshDistanceMaterial===!0){const L=i.properties.get(A);L.light=b}return A}function M(S,_,b,R,A,C){if(S.visible===!1)return;if(S.layers.test(A)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&C===3)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,S.matrixWorld);const I=e.update(S),U=S.material;if(Array.isArray(U)){const k=I.groups;for(let z=0,K=k.length;z<K;z++){const G=k[z],H=U[G.materialIndex];if(H&&H.visible){const Z=v(S,H,R,C);S.onBeforeShadow(i,S,_,b,I,Z,G),i.renderBufferDirect(b,null,I,Z,S,G),S.onAfterShadow(i,S,_,b,I,Z,G)}}}else if(U.visible){const k=v(S,U,R,C);S.onBeforeShadow(i,S,_,b,I,k,null),i.renderBufferDirect(b,null,I,k,S,null),S.onAfterShadow(i,S,_,b,I,k,null)}}const B=S.children;for(let I=0,U=B.length;I<U;I++)M(B[I],_,b,R,A,C)}function E(S){S.target.removeEventListener("dispose",E);for(const b in c){const R=c[b],A=S.target.uuid;A in R&&(R[A].dispose(),delete R[A])}}}function fg(i,e){function t(){let N=!1;const ee=new ft;let J=null;const ge=new ft(0,0,0,0);return{setMask:function(he){J!==he&&!N&&(i.colorMask(he,he,he,he),J=he)},setLocked:function(he){N=he},setClear:function(he,fe,Oe,je,ce){ce===!0&&(he*=je,fe*=je,Oe*=je),ee.set(he,fe,Oe,je),ge.equals(ee)===!1&&(i.clearColor(he,fe,Oe,je),ge.copy(ee))},reset:function(){N=!1,J=null,ge.set(-1,0,0,0)}}}function n(){let N=!1,ee=!1,J=null,ge=null,he=null;return{setReversed:function(fe){if(ee!==fe){const Oe=e.get("EXT_clip_control");fe?Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.ZERO_TO_ONE_EXT):Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.NEGATIVE_ONE_TO_ONE_EXT),ee=fe;const je=he;he=null,this.setClear(je)}},getReversed:function(){return ee},setTest:function(fe){fe?pe(i.DEPTH_TEST):Ne(i.DEPTH_TEST)},setMask:function(fe){J!==fe&&!N&&(i.depthMask(fe),J=fe)},setFunc:function(fe){if(ee&&(fe=Nh[fe]),ge!==fe){switch(fe){case 0:i.depthFunc(i.NEVER);break;case 1:i.depthFunc(i.ALWAYS);break;case 2:i.depthFunc(i.LESS);break;case 3:i.depthFunc(i.LEQUAL);break;case 4:i.depthFunc(i.EQUAL);break;case 5:i.depthFunc(i.GEQUAL);break;case 6:i.depthFunc(i.GREATER);break;case 7:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ge=fe}},setLocked:function(fe){N=fe},setClear:function(fe){he!==fe&&(he=fe,ee&&(fe=1-fe),i.clearDepth(fe))},reset:function(){N=!1,J=null,ge=null,he=null,ee=!1}}}function r(){let N=!1,ee=null,J=null,ge=null,he=null,fe=null,Oe=null,je=null,ce=null;return{setTest:function(ze){N||(ze?pe(i.STENCIL_TEST):Ne(i.STENCIL_TEST))},setMask:function(ze){ee!==ze&&!N&&(i.stencilMask(ze),ee=ze)},setFunc:function(ze,$e,we){(J!==ze||ge!==$e||he!==we)&&(i.stencilFunc(ze,$e,we),J=ze,ge=$e,he=we)},setOp:function(ze,$e,we){(fe!==ze||Oe!==$e||je!==we)&&(i.stencilOp(ze,$e,we),fe=ze,Oe=$e,je=we)},setLocked:function(ze){N=ze},setClear:function(ze){ce!==ze&&(i.clearStencil(ze),ce=ze)},reset:function(){N=!1,ee=null,J=null,ge=null,he=null,fe=null,Oe=null,je=null,ce=null}}}const s=new t,a=new n,o=new r;let l={};const c=new WeakMap;let h={},u={},d={},f=new WeakMap,p=[],x=null,m=!1,g=null,y=null,v=null,M=null,E=null,S=null,_=null,b=new Be(0,0,0),R=0,A=!1,C=null,L=null,B=null,I=null,U=null;const k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,K=0;const G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(G)[1]),z=K>=1):G.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),z=K>=2);let H=null,Z={};const ae=i.getParameter(i.SCISSOR_BOX),Ee=i.getParameter(i.VIEWPORT),q=new ft().fromArray(ae),ie=new ft().fromArray(Ee);function xe(N,ee,J,ge){const he=new Uint8Array(4),fe=i.createTexture();i.bindTexture(N,fe),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Oe=0;Oe<J;Oe++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(ee,0,i.RGBA,1,1,ge,0,i.RGBA,i.UNSIGNED_BYTE,he):i.texImage2D(ee+Oe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,he);return fe}const ue={};ue[i.TEXTURE_2D]=xe(i.TEXTURE_2D,i.TEXTURE_2D,1),ue[i.TEXTURE_CUBE_MAP]=xe(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[i.TEXTURE_2D_ARRAY]=xe(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ue[i.TEXTURE_3D]=xe(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),pe(i.DEPTH_TEST),a.setFunc(3),Ae(!1),Me(1),pe(i.CULL_FACE),le(0);function pe(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function Ne(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function gt(N,ee){return d[N]!==ee?(i.bindFramebuffer(N,ee),d[N]=ee,N===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ee),N===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ee),!0):!1}function Ue(N,ee){let J=p,ge=!1;if(N){J=f.get(ee),J===void 0&&(J=[],f.set(ee,J));const he=N.textures;if(J.length!==he.length||J[0]!==i.COLOR_ATTACHMENT0){for(let fe=0,Oe=he.length;fe<Oe;fe++)J[fe]=i.COLOR_ATTACHMENT0+fe;J.length=he.length,ge=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,ge=!0);ge&&i.drawBuffers(J)}function Ve(N){return x!==N?(i.useProgram(N),x=N,!0):!1}const Ze={100:i.FUNC_ADD,101:i.FUNC_SUBTRACT,102:i.FUNC_REVERSE_SUBTRACT};Ze[103]=i.MIN,Ze[104]=i.MAX;const te={200:i.ZERO,201:i.ONE,202:i.SRC_COLOR,204:i.SRC_ALPHA,210:i.SRC_ALPHA_SATURATE,208:i.DST_COLOR,206:i.DST_ALPHA,203:i.ONE_MINUS_SRC_COLOR,205:i.ONE_MINUS_SRC_ALPHA,209:i.ONE_MINUS_DST_COLOR,207:i.ONE_MINUS_DST_ALPHA,211:i.CONSTANT_COLOR,212:i.ONE_MINUS_CONSTANT_COLOR,213:i.CONSTANT_ALPHA,214:i.ONE_MINUS_CONSTANT_ALPHA};function le(N,ee,J,ge,he,fe,Oe,je,ce,ze){if(N===0){m===!0&&(Ne(i.BLEND),m=!1);return}if(m===!1&&(pe(i.BLEND),m=!0),N!==5){if(N!==g||ze!==A){if((y!==100||E!==100)&&(i.blendEquation(i.FUNC_ADD),y=100,E=100),ze)switch(N){case 1:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.ONE,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ut("WebGLState: Invalid blending: ",N);break}else switch(N){case 1:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case 3:ut("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case 4:ut("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ut("WebGLState: Invalid blending: ",N);break}v=null,M=null,S=null,_=null,b.set(0,0,0),R=0,g=N,A=ze}return}he=he||ee,fe=fe||J,Oe=Oe||ge,(ee!==y||he!==E)&&(i.blendEquationSeparate(Ze[ee],Ze[he]),y=ee,E=he),(J!==v||ge!==M||fe!==S||Oe!==_)&&(i.blendFuncSeparate(te[J],te[ge],te[fe],te[Oe]),v=J,M=ge,S=fe,_=Oe),(je.equals(b)===!1||ce!==R)&&(i.blendColor(je.r,je.g,je.b,ce),b.copy(je),R=ce),g=N,A=!1}function re(N,ee){N.side===2?Ne(i.CULL_FACE):pe(i.CULL_FACE);let J=N.side===1;ee&&(J=!J),Ae(J),N.blending===1&&N.transparent===!1?le(0):le(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),s.setMask(N.colorWrite);const ge=N.stencilWrite;o.setTest(ge),ge&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Fe(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?pe(i.SAMPLE_ALPHA_TO_COVERAGE):Ne(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ae(N){C!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),C=N)}function Me(N){N!==0?(pe(i.CULL_FACE),N!==L&&(N===1?i.cullFace(i.BACK):N===2?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ne(i.CULL_FACE),L=N}function Je(N){N!==B&&(z&&i.lineWidth(N),B=N)}function Fe(N,ee,J){N?(pe(i.POLYGON_OFFSET_FILL),(I!==ee||U!==J)&&(I=ee,U=J,a.getReversed()&&(ee=-ee,J=-J),i.polygonOffset(ee,J))):Ne(i.POLYGON_OFFSET_FILL)}function nt(N){N?pe(i.SCISSOR_TEST):Ne(i.SCISSOR_TEST)}function it(N){N===void 0&&(N=i.TEXTURE0+k-1),H!==N&&(i.activeTexture(N),H=N)}function pt(N,ee,J){J===void 0&&(H===null?J=i.TEXTURE0+k-1:J=H);let ge=Z[J];ge===void 0&&(ge={type:void 0,texture:void 0},Z[J]=ge),(ge.type!==N||ge.texture!==ee)&&(H!==J&&(i.activeTexture(J),H=J),i.bindTexture(N,ee||ue[N]),ge.type=N,ge.texture=ee)}function O(){const N=Z[H];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function Ft(){try{i.compressedTexImage2D(...arguments)}catch(N){ut("WebGLState:",N)}}function tt(){try{i.compressedTexImage3D(...arguments)}catch(N){ut("WebGLState:",N)}}function vt(){try{i.texSubImage2D(...arguments)}catch(N){ut("WebGLState:",N)}}function ve(){try{i.texSubImage3D(...arguments)}catch(N){ut("WebGLState:",N)}}function Ct(){try{i.compressedTexSubImage2D(...arguments)}catch(N){ut("WebGLState:",N)}}function Ge(){try{i.compressedTexSubImage3D(...arguments)}catch(N){ut("WebGLState:",N)}}function We(){try{i.texStorage2D(...arguments)}catch(N){ut("WebGLState:",N)}}function P(){try{i.texStorage3D(...arguments)}catch(N){ut("WebGLState:",N)}}function w(){try{i.texImage2D(...arguments)}catch(N){ut("WebGLState:",N)}}function W(){try{i.texImage3D(...arguments)}catch(N){ut("WebGLState:",N)}}function oe(N){return u[N]!==void 0?u[N]:i.getParameter(N)}function ne(N,ee){u[N]!==ee&&(i.pixelStorei(N,ee),u[N]=ee)}function de(N){q.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),q.copy(N))}function ye(N){ie.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),ie.copy(N))}function Q(N,ee){let J=c.get(ee);J===void 0&&(J=new WeakMap,c.set(ee,J));let ge=J.get(N);ge===void 0&&(ge=i.getUniformBlockIndex(ee,N.name),i.uniformBlockBinding(ee,ge,ge),J.set(N,ge))}function j(N,ee,J){const he=c.get(ee).get(N);l[he]!==J&&(i.bindBufferBase(i.UNIFORM_BUFFER,he,J),l[he]=J)}function me(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},H=null,Z={},d={},l={},f=new WeakMap,p=[],x=null,m=!1,g=null,y=null,v=null,M=null,E=null,S=null,_=null,b=new Be(0,0,0),R=0,A=!1,C=null,L=null,B=null,I=null,U=null,q.set(0,0,i.canvas.width,i.canvas.height),ie.set(0,0,i.canvas.width,i.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:pe,disable:Ne,bindFramebuffer:gt,drawBuffers:Ue,useProgram:Ve,setBlending:le,setMaterial:re,setFlipSided:Ae,setCullFace:Me,setLineWidth:Je,setPolygonOffset:Fe,setScissorTest:nt,activeTexture:it,bindTexture:pt,unbindTexture:O,compressedTexImage2D:Ft,compressedTexImage3D:tt,texImage2D:w,texImage3D:W,pixelStorei:ne,getParameter:oe,updateUBOMapping:Q,uniformBlockBinding:j,texStorage2D:We,texStorage3D:P,texSubImage2D:vt,texSubImage3D:ve,compressedTexSubImage2D:Ct,compressedTexSubImage3D:Ge,scissor:de,viewport:ye,reset:me}}function pg(i,e,t,n,r,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new se,h=new WeakMap,u=new Set;let d;const f=new WeakMap,p=new Set,x=new FinalizationRegistry(P=>p.delete(P));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,w){return m?new OffscreenCanvas(P,w):cs("canvas")}function y(P,w,W){let oe=1;const ne=We(P);if((ne.width>W||ne.height>W)&&(oe=W/Math.max(ne.width,ne.height)),oe<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const de=Math.floor(oe*ne.width),ye=Math.floor(oe*ne.height);d===void 0&&(d=g(de,ye));const Q=w?g(de,ye):d;return Q.width=de,Q.height=ye,Q.getContext("2d").drawImage(P,0,0,de,ye),He("WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+de+"x"+ye+")."),Q}else return"data"in P&&He("WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),P;return P}function v(P){return P.generateMipmaps}function M(P){i.generateMipmap(P)}function E(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(P,w,W,oe,ne,de=!1){if(P!==null){if(i[P]!==void 0)return i[P];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let ye;oe&&(ye=e.get("EXT_texture_norm16"),ye||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Q=w;if(w===i.RED&&(W===i.FLOAT&&(Q=i.R32F),W===i.HALF_FLOAT&&(Q=i.R16F),W===i.UNSIGNED_BYTE&&(Q=i.R8),W===i.UNSIGNED_SHORT&&ye&&(Q=ye.R16_EXT),W===i.SHORT&&ye&&(Q=ye.R16_SNORM_EXT)),w===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&(Q=i.R8UI),W===i.UNSIGNED_SHORT&&(Q=i.R16UI),W===i.UNSIGNED_INT&&(Q=i.R32UI),W===i.BYTE&&(Q=i.R8I),W===i.SHORT&&(Q=i.R16I),W===i.INT&&(Q=i.R32I)),w===i.RG&&(W===i.FLOAT&&(Q=i.RG32F),W===i.HALF_FLOAT&&(Q=i.RG16F),W===i.UNSIGNED_BYTE&&(Q=i.RG8),W===i.UNSIGNED_SHORT&&ye&&(Q=ye.RG16_EXT),W===i.SHORT&&ye&&(Q=ye.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&(Q=i.RG8UI),W===i.UNSIGNED_SHORT&&(Q=i.RG16UI),W===i.UNSIGNED_INT&&(Q=i.RG32UI),W===i.BYTE&&(Q=i.RG8I),W===i.SHORT&&(Q=i.RG16I),W===i.INT&&(Q=i.RG32I)),w===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),W===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),W===i.UNSIGNED_INT&&(Q=i.RGB32UI),W===i.BYTE&&(Q=i.RGB8I),W===i.SHORT&&(Q=i.RGB16I),W===i.INT&&(Q=i.RGB32I)),w===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),W===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),W===i.UNSIGNED_INT&&(Q=i.RGBA32UI),W===i.BYTE&&(Q=i.RGBA8I),W===i.SHORT&&(Q=i.RGBA16I),W===i.INT&&(Q=i.RGBA32I)),w===i.RGB&&(W===i.UNSIGNED_SHORT&&ye&&(Q=ye.RGB16_EXT),W===i.SHORT&&ye&&(Q=ye.RGB16_SNORM_EXT),W===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),W===i.UNSIGNED_INT_10F_11F_11F_REV&&(Q=i.R11F_G11F_B10F)),w===i.RGBA){const j=de?ls:at.getTransfer(ne);W===i.FLOAT&&(Q=i.RGBA32F),W===i.HALF_FLOAT&&(Q=i.RGBA16F),W===i.UNSIGNED_BYTE&&(Q=j===_t?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT&&ye&&(Q=ye.RGBA16_EXT),W===i.SHORT&&ye&&(Q=ye.RGBA16_SNORM_EXT),W===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Q}function _(P,w){let W;return P?w===null||w===1014||w===1020?W=i.DEPTH24_STENCIL8:w===1015?W=i.DEPTH32F_STENCIL8:w===1012&&(W=i.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===1014||w===1020?W=i.DEPTH_COMPONENT24:w===1015?W=i.DEPTH_COMPONENT32F:w===1012&&(W=i.DEPTH_COMPONENT16),W}function b(P,w){return v(P)===!0||P.isFramebufferTexture&&P.minFilter!==1003&&P.minFilter!==1006?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function R(P){const w=new WeakRef(P);n.get(P).__ref=w,p.add(w),x.register(P,w,w)}function A(P){const w=n.get(P).__ref;w!==void 0&&(p.delete(w),x.unregister(w))}function C(P){B(P.target)}function L(P){I(P.target)}function B(P){P.removeEventListener("dispose",C),A(P),k(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&u.delete(P)}function I(P){P.removeEventListener("dispose",L),A(P),K(P)}function U(){for(const P of p){const w=P.deref();w!==void 0&&(w.isRenderTarget===!0?I(w):B(w))}p.clear(),u.clear()}function k(P){const w=n.get(P);if(w.__webglInit===void 0)return;const W=P.source,oe=f.get(W);if(oe){const ne=oe[w.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&z(P),Object.keys(oe).length===0&&f.delete(W)}n.remove(P)}function z(P){const w=n.get(P);i.deleteTexture(w.__webglTexture);const W=P.source,oe=f.get(W);delete oe[w.__cacheKey],a.memory.textures--}function K(P){const w=n.get(P);w.__depthDisposeCallback&&w.__depthDisposeCallback();const W=P.depthTexture;if(W&&W.renderTarget===P&&B(W),P.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(w.__webglFramebuffer[ne]))for(let de=0;de<w.__webglFramebuffer[ne].length;de++)i.deleteFramebuffer(w.__webglFramebuffer[ne][de]);else i.deleteFramebuffer(w.__webglFramebuffer[ne]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[ne])}else{if(Array.isArray(w.__webglFramebuffer))for(let ne=0;ne<w.__webglFramebuffer.length;ne++)i.deleteFramebuffer(w.__webglFramebuffer[ne]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let ne=0;ne<w.__webglColorRenderbuffer.length;ne++)w.__webglColorRenderbuffer[ne]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[ne]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}const oe=P.textures;for(let ne=0,de=oe.length;ne<de;ne++){const ye=n.get(oe[ne]);ye.__webglTexture&&(i.deleteTexture(ye.__webglTexture),a.memory.textures--),n.remove(oe[ne])}n.remove(P)}let G=0;function H(){G=0}function Z(){return G}function ae(P){G=P}function Ee(){const P=G;return P>=r.maxTextures&&He("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+r.maxTextures),G+=1,P}function q(P){const w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.mipmapsAutoUpdate),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function ie(P,w){const W=n.get(P);if(P.isVideoTexture&&Ct(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&W.__version!==P.version){const oe=P.image;if(oe===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(oe.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{re(W,P,w);return}}else P.isExternalTexture&&(W.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+w)}function xe(P,w){const W=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&W.__version!==P.version){re(W,P,w);return}else P.isExternalTexture&&(W.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+w)}function ue(P,w){const W=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&W.__version!==P.version){re(W,P,w);return}t.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+w)}function pe(P,w){const W=n.get(P);if(P.version>0&&W.__version!==P.version){Ae(W,P,w);return}t.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+w)}const Ne={1e3:i.REPEAT,1001:i.CLAMP_TO_EDGE,1002:i.MIRRORED_REPEAT},gt={1003:i.NEAREST,1004:i.NEAREST_MIPMAP_NEAREST,1005:i.NEAREST_MIPMAP_LINEAR,1006:i.LINEAR,1007:i.LINEAR_MIPMAP_NEAREST,1008:i.LINEAR_MIPMAP_LINEAR},Ue={512:i.NEVER,519:i.ALWAYS,513:i.LESS,515:i.LEQUAL,514:i.EQUAL,518:i.GEQUAL,516:i.GREATER,517:i.NOTEQUAL};function Ve(P,w){if(w.type===1015&&e.has("OES_texture_float_linear")===!1&&(w.magFilter===1006||w.magFilter===1007||w.magFilter===1005||w.magFilter===1008||w.minFilter===1006||w.minFilter===1007||w.minFilter===1005||w.minFilter===1008)&&He("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,Ne[w.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,Ne[w.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,Ne[w.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,gt[w.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,gt[w.minFilter]),w.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,Ue[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===1003||w.minFilter!==1005&&w.minFilter!==1008||w.type===1015&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){const W=e.get("EXT_texture_filter_anisotropic");i.texParameterf(P,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,r.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Ze(P,w){let W=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",C),R(w));const oe=w.source;let ne=f.get(oe);ne===void 0&&(ne={},f.set(oe,ne));const de=q(w);if(de!==P.__cacheKey){ne[de]===void 0&&(ne[de]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,W=!0),ne[de].usedTimes++;const ye=ne[P.__cacheKey];ye!==void 0&&(ne[P.__cacheKey].usedTimes--,ye.usedTimes===0&&z(w)),P.__cacheKey=de,P.__webglTexture=ne[de].texture}return W}function te(P,w,W){return Math.floor(Math.floor(P/W)/w)}function le(P,w,W,oe){const de=P.updateRanges;if(de.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,W,oe,w.data);else{de.sort((N,ee)=>N.start-ee.start);let ye=0;for(let N=1;N<de.length;N++){const ee=de[ye],J=de[N],ge=ee.start+ee.count,he=te(J.start,w.width,4),fe=te(ee.start,w.width,4);J.start<=ge+1&&he===fe&&te(J.start+J.count-1,w.width,4)===he?ee.count=Math.max(ee.count,J.start+J.count-ee.start):(++ye,de[ye]=J)}de.length=ye+1;const Q=t.getParameter(i.UNPACK_ROW_LENGTH),j=t.getParameter(i.UNPACK_SKIP_PIXELS),me=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let N=0,ee=de.length;N<ee;N++){const J=de[N],ge=Math.floor(J.start/4),he=Math.ceil(J.count/4),fe=ge%w.width,Oe=Math.floor(ge/w.width),je=he,ce=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,fe),t.pixelStorei(i.UNPACK_SKIP_ROWS,Oe),t.texSubImage2D(i.TEXTURE_2D,0,fe,Oe,je,ce,W,oe,w.data)}P.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Q),t.pixelStorei(i.UNPACK_SKIP_PIXELS,j),t.pixelStorei(i.UNPACK_SKIP_ROWS,me)}}function re(P,w,W){let oe=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(oe=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(oe=i.TEXTURE_3D);const ne=Ze(P,w),de=w.source;t.bindTexture(oe,P.__webglTexture,i.TEXTURE0+W);const ye=n.get(de);if(de.version!==ye.__version||ne===!0){if(t.activeTexture(i.TEXTURE0+W),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){const ce=at.getPrimaries(at.workingColorSpace),ze=w.colorSpace===""?null:at.getPrimaries(w.colorSpace),$e=w.colorSpace===""||ce===ze?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,$e)}t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let j=y(w.image,!1,r.maxTextureSize);j=Ge(w,j);const me=s.convert(w.format,w.colorSpace),N=s.convert(w.type);let ee=S(w.internalFormat,me,N,w.normalized,w.colorSpace,w.isVideoTexture);Ve(oe,w);let J;const ge=w.mipmaps,he=w.isVideoTexture!==!0,fe=ye.__version===void 0||ne===!0,Oe=de.dataReady,je=b(w,j);if(w.isDepthTexture)ee=_(w.format===1027,w.type),fe&&(he?t.texStorage2D(i.TEXTURE_2D,1,ee,j.width,j.height):t.texImage2D(i.TEXTURE_2D,0,ee,j.width,j.height,0,me,N,null));else if(w.isDataTexture)if(ge.length>0){he&&fe&&t.texStorage2D(i.TEXTURE_2D,je,ee,ge[0].width,ge[0].height);for(let ce=0,ze=ge.length;ce<ze;ce++)J=ge[ce],he?Oe&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,J.width,J.height,me,N,J.data):t.texImage2D(i.TEXTURE_2D,ce,ee,J.width,J.height,0,me,N,J.data);w.generateMipmaps=!1}else he?(fe&&t.texStorage2D(i.TEXTURE_2D,je,ee,j.width,j.height),Oe&&le(w,j,me,N)):t.texImage2D(i.TEXTURE_2D,0,ee,j.width,j.height,0,me,N,j.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){he&&fe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,je,ee,ge[0].width,ge[0].height,j.depth);for(let ce=0,ze=ge.length;ce<ze;ce++)if(J=ge[ce],w.format!==1023)if(me!==null)if(he){if(Oe)if(w.layerUpdates.size>0){const $e=tc(J.width,J.height,w.format,w.type);for(const we of w.layerUpdates){const xt=J.data.subarray(we*$e/J.data.BYTES_PER_ELEMENT,(we+1)*$e/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,we,J.width,J.height,1,me,xt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,J.width,J.height,j.depth,me,J.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ce,ee,J.width,J.height,j.depth,0,J.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else he?Oe&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,J.width,J.height,j.depth,me,N,J.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ce,ee,J.width,J.height,j.depth,0,me,N,J.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{he&&fe&&t.texStorage2D(i.TEXTURE_2D,je,ee,ge[0].width,ge[0].height);for(let ce=0,ze=ge.length;ce<ze;ce++)J=ge[ce],w.format!==1023?me!==null?he?Oe&&t.compressedTexSubImage2D(i.TEXTURE_2D,ce,0,0,J.width,J.height,me,J.data):t.compressedTexImage2D(i.TEXTURE_2D,ce,ee,J.width,J.height,0,J.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):he?Oe&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,J.width,J.height,me,N,J.data):t.texImage2D(i.TEXTURE_2D,ce,ee,J.width,J.height,0,me,N,J.data)}else if(w.isDataArrayTexture)if(he){if(fe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,je,ee,j.width,j.height,j.depth),Oe)if(w.layerUpdates.size>0){const ce=tc(j.width,j.height,w.format,w.type);for(const ze of w.layerUpdates){const $e=j.data.subarray(ze*ce/j.data.BYTES_PER_ELEMENT,(ze+1)*ce/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ze,j.width,j.height,1,me,N,$e)}w.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,me,N,j.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ee,j.width,j.height,j.depth,0,me,N,j.data);else if(w.isData3DTexture)he?(fe&&t.texStorage3D(i.TEXTURE_3D,je,ee,j.width,j.height,j.depth),Oe&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,me,N,j.data)):t.texImage3D(i.TEXTURE_3D,0,ee,j.width,j.height,j.depth,0,me,N,j.data);else if(w.isFramebufferTexture){if(fe)if(he)t.texStorage2D(i.TEXTURE_2D,je,ee,j.width,j.height);else{let ce=j.width,ze=j.height;for(let $e=0;$e<je;$e++)t.texImage2D(i.TEXTURE_2D,$e,ee,ce,ze,0,me,N,null),ce>>=1,ze>>=1}}else if(w.isHTMLTexture){if("texElementImage2D"in i){const ce=i.canvas;if(ce.hasAttribute("layoutsubtree")||ce.setAttribute("layoutsubtree","true"),j.parentNode!==ce){ce.appendChild(j),u.add(w),ce.onpaint=ze=>{const $e=ze.changedElements;for(const we of u)$e.includes(we.image)&&(we.needsUpdate=!0)},ce.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,j);else{const $e=i.RGBA,we=i.RGBA,xt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,$e,we,xt,j)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ge.length>0){if(he&&fe){const ce=We(ge[0]);t.texStorage2D(i.TEXTURE_2D,je,ee,ce.width,ce.height)}for(let ce=0,ze=ge.length;ce<ze;ce++)J=ge[ce],he?Oe&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,me,N,J):t.texImage2D(i.TEXTURE_2D,ce,ee,me,N,J);w.generateMipmaps=!1}else if(he){if(fe){const ce=We(j);t.texStorage2D(i.TEXTURE_2D,je,ee,ce.width,ce.height)}Oe&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,me,N,j)}else t.texImage2D(i.TEXTURE_2D,0,ee,me,N,j);v(w)&&w.mipmapsAutoUpdate===!0&&M(oe),ye.__version=de.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function Ae(P,w,W){if(w.image.length!==6)return;const oe=Ze(P,w),ne=w.source;t.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+W);const de=n.get(ne);if(ne.version!==de.__version||oe===!0){t.activeTexture(i.TEXTURE0+W);const ye=at.getPrimaries(at.workingColorSpace),Q=w.colorSpace===""?null:at.getPrimaries(w.colorSpace),j=w.colorSpace===""||ye===Q?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);const me=w.isCompressedTexture||w.image[0].isCompressedTexture,N=w.image[0]&&w.image[0].isDataTexture,ee=[];for(let we=0;we<6;we++)!me&&!N?ee[we]=y(w.image[we],!0,r.maxCubemapSize):ee[we]=N?w.image[we].image:w.image[we],ee[we]=Ge(w,ee[we]);const J=ee[0],ge=s.convert(w.format,w.colorSpace),he=s.convert(w.type);let fe=S(w.internalFormat,ge,he,w.normalized,w.colorSpace);const Oe=w.isVideoTexture!==!0,je=de.__version===void 0||oe===!0,ce=ne.dataReady;let ze=b(w,J);Ve(i.TEXTURE_CUBE_MAP,w);let $e;if(w.isDepthTexture){if(fe=_(w.format===1027,w.type),je)if(Oe)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,fe,J.width,J.height);else for(let we=0;we<6;we++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,fe,J.width,J.height,0,ge,he,null)}else if(me){Oe&&je&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,fe,J.width,J.height);for(let we=0;we<6;we++){$e=ee[we].mipmaps;for(let xt=0;xt<$e.length;xt++){const Ht=$e[xt];w.format!==1023?ge!==null?Oe?ce&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,xt,0,0,Ht.width,Ht.height,ge,Ht.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,xt,fe,Ht.width,Ht.height,0,Ht.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Oe?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,xt,0,0,Ht.width,Ht.height,ge,he,Ht.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,xt,fe,Ht.width,Ht.height,0,ge,he,Ht.data)}}}else{if($e=w.mipmaps,Oe&&je){$e.length>0&&ze++;const we=We(ee[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,fe,we.width,we.height)}for(let we=0;we<6;we++)if(N){Oe?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,0,0,ee[we].width,ee[we].height,ge,he,ee[we].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,fe,ee[we].width,ee[we].height,0,ge,he,ee[we].data);for(let xt=0;xt<$e.length;xt++){const gi=$e[xt].image[we].image;Oe?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,xt+1,0,0,gi.width,gi.height,ge,he,gi.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,xt+1,fe,gi.width,gi.height,0,ge,he,gi.data)}}else{Oe?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,0,0,ge,he,ee[we]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,fe,ge,he,ee[we]);for(let xt=0;xt<$e.length;xt++){const Ht=$e[xt];Oe?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,xt+1,0,0,ge,he,Ht.image[we]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,xt+1,fe,ge,he,Ht.image[we])}}}v(w)&&w.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),de.__version=ne.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function Me(P,w,W,oe,ne,de){const ye=s.convert(W.format,W.colorSpace),Q=s.convert(W.type),j=S(W.internalFormat,ye,Q,W.normalized,W.colorSpace),me=n.get(w),N=n.get(W);if(N.__renderTarget=w,!me.__hasExternalTextures){const ee=Math.max(1,w.width>>de),J=Math.max(1,w.height>>de);ne===i.TEXTURE_3D||ne===i.TEXTURE_2D_ARRAY?t.texImage3D(ne,de,j,ee,J,w.depth,0,ye,Q,null):t.texImage2D(ne,de,j,ee,J,0,ye,Q,null)}t.bindFramebuffer(i.FRAMEBUFFER,P),ve(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,oe,ne,N.__webglTexture,0,vt(w)):(ne===i.TEXTURE_2D||ne>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,oe,ne,N.__webglTexture,de),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Je(P,w,W){if(i.bindRenderbuffer(i.RENDERBUFFER,P),w.depthBuffer){const oe=w.depthTexture,ne=oe&&oe.isDepthTexture?oe.type:null,de=_(w.stencilBuffer,ne),ye=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ve(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,vt(w),de,w.width,w.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,vt(w),de,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,de,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ye,i.RENDERBUFFER,P)}else{const oe=w.textures;for(let ne=0;ne<oe.length;ne++){const de=oe[ne],ye=s.convert(de.format,de.colorSpace),Q=s.convert(de.type),j=S(de.internalFormat,ye,Q,de.normalized,de.colorSpace);ve(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,vt(w),j,w.width,w.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,vt(w),j,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,j,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Fe(P,w,W){const oe=w.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const ne=n.get(w.depthTexture);ne.__renderTarget=w;const de=oe?w.depthTexture.image[0]:w.depthTexture.image;(!ne.__webglTexture||de.width!==w.width||de.height!==w.height)&&(de.width=w.width,de.height=w.height,w.depthTexture.needsUpdate=!0),oe?pe(w.depthTexture,0):ie(w.depthTexture,0);const ye=ne.__webglTexture,Q=vt(w),j=oe?i.TEXTURE_CUBE_MAP_POSITIVE_X+W:i.TEXTURE_2D,me=w.depthTexture.format===1027?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===1026)ve(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,j,ye,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,me,j,ye,0);else if(w.depthTexture.format===1027)ve(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,j,ye,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,me,j,ye,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function nt(P){const w=n.get(P),W=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){const oe=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),oe){const ne=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,oe.removeEventListener("dispose",ne)};oe.addEventListener("dispose",ne),w.__depthDisposeCallback=ne}w.__boundDepthTexture=oe}if(P.depthTexture&&!w.__autoAllocateDepthBuffer)if(W)for(let oe=0;oe<6;oe++)Fe(w.__webglFramebuffer[oe],P,oe);else P.texture.mipmaps.length>0?Fe(w.__webglFramebuffer[0],P,0):Fe(w.__webglFramebuffer,P,0);else if(W){w.__webglDepthbuffer=[];for(let oe=0;oe<6;oe++)if(t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[oe]),w.__webglDepthbuffer[oe]===void 0)w.__webglDepthbuffer[oe]=i.createRenderbuffer(),Je(w.__webglDepthbuffer[oe],P,!1);else{const ne=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=w.__webglDepthbuffer[oe];i.bindRenderbuffer(i.RENDERBUFFER,de),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,de)}}else if(P.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),Je(w.__webglDepthbuffer,P,!1);else{const ne=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,de),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,de)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function it(P,w,W){const oe=n.get(P);w!==void 0&&Me(oe.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&nt(P)}function pt(P){const w=P.texture,W=n.get(P),oe=n.get(w);P.addEventListener("dispose",L),R(P);const ne=P.textures,de=P.isWebGLCubeRenderTarget===!0,ye=ne.length>1;if(ye||(oe.__webglTexture===void 0&&(oe.__webglTexture=i.createTexture()),oe.__version=w.version,a.memory.textures++),de){W.__webglFramebuffer=[];for(let Q=0;Q<6;Q++)if(w.mipmaps.length>0){W.__webglFramebuffer[Q]=[];for(let j=0;j<w.mipmaps.length;j++)W.__webglFramebuffer[Q][j]=i.createFramebuffer()}else W.__webglFramebuffer[Q]=i.createFramebuffer()}else{if(w.mipmaps.length>0){W.__webglFramebuffer=[];for(let Q=0;Q<w.mipmaps.length;Q++)W.__webglFramebuffer[Q]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(ye)for(let Q=0,j=ne.length;Q<j;Q++){const me=n.get(ne[Q]);me.__webglTexture===void 0&&(me.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&ve(P)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let Q=0;Q<ne.length;Q++){const j=ne[Q];W.__webglColorRenderbuffer[Q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[Q]);const me=s.convert(j.format,j.colorSpace),N=s.convert(j.type),ee=S(j.internalFormat,me,N,j.normalized,j.colorSpace,P.isXRRenderTarget===!0),J=vt(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,J,ee,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,W.__webglColorRenderbuffer[Q])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),Je(W.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(de){t.bindTexture(i.TEXTURE_CUBE_MAP,oe.__webglTexture),Ve(i.TEXTURE_CUBE_MAP,w);for(let Q=0;Q<6;Q++)if(w.mipmaps.length>0)for(let j=0;j<w.mipmaps.length;j++)Me(W.__webglFramebuffer[Q][j],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,j);else Me(W.__webglFramebuffer[Q],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0);v(w)?M(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}else if(ye){for(let Q=0,j=ne.length;Q<j;Q++){const me=ne[Q],N=n.get(me);let ee=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ee=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ee,N.__webglTexture),Ve(ee,me),Me(W.__webglFramebuffer,P,me,i.COLOR_ATTACHMENT0+Q,ee,0),v(me)&&M(ee)}t.unbindTexture()}else{let Q=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Q=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Q,oe.__webglTexture),Ve(Q,w),w.mipmaps.length>0)for(let j=0;j<w.mipmaps.length;j++)Me(W.__webglFramebuffer[j],P,w,i.COLOR_ATTACHMENT0,Q,j);else Me(W.__webglFramebuffer,P,w,i.COLOR_ATTACHMENT0,Q,0);v(w)?M(Q):w.mipmaps.length>0&&i.texParameteri(Q,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}P.depthBuffer&&nt(P)}function O(P){const w=P.textures;for(let W=0,oe=w.length;W<oe;W++){const ne=w[W];if(v(ne)&&ne.mipmapsAutoUpdate===!0){const de=E(P),ye=n.get(ne).__webglTexture;t.bindTexture(de,ye),M(de),t.unbindTexture()}}}const Ft=[];function tt(P){if(P.samples>0){if(ve(P)===!1){const w=P.textures,W=P.width,oe=P.height;let ne=i.COLOR_BUFFER_BIT;const de=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=n.get(P),Q=w.length>1;if(Q)for(let me=0;me<w.length;me++)t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ye.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer);for(let me=0;me<w.length;me++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(ne|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(ne|=i.STENCIL_BUFFER_BIT)),Q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ye.__webglColorRenderbuffer[me]);const N=n.get(w[me]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,N,0)}i.blitFramebuffer(0,0,W,oe,0,0,W,oe,ne,i.NEAREST),l===!0&&(Ft.length=0,Ft.push(i.COLOR_ATTACHMENT0+me),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Ft.push(de),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ft))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Q)for(let me=0;me<w.length;me++){t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,ye.__webglColorRenderbuffer[me]);const N=n.get(w[me]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,N,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){const w=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function vt(P){return Math.min(r.maxSamples,P.samples)}function ve(P){const w=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Ct(P){const w=a.render.frame;h.get(P)!==w&&(h.set(P,w),P.update())}function Ge(P,w){const W=P.colorSpace,oe=P.format,ne=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||W!==os&&W!==""&&(at.getTransfer(W)===_t?(oe!==1023||ne!==1009)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ut("WebGLTextures: Unsupported texture color space:",W)),w}function We(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=Ee,this.resetTextureUnits=H,this.getTextureUnits=Z,this.setTextureUnits=ae,this.setTexture2D=ie,this.setTexture2DArray=xe,this.setTexture3D=ue,this.setTextureCube=pe,this.rebindTextures=it,this.setupRenderTarget=pt,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=tt,this.setupDepthRenderbuffer=nt,this.setupFrameBufferTexture=Me,this.useMultisampledRTT=ve,this.dispose=U}function mg(i,e){function t(n,r=""){let s;const a=at.getTransfer(r);if(n===1009)return i.UNSIGNED_BYTE;if(n===1017)return i.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return i.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return i.BYTE;if(n===1011)return i.SHORT;if(n===1012)return i.UNSIGNED_SHORT;if(n===1013)return i.INT;if(n===1014)return i.UNSIGNED_INT;if(n===1015)return i.FLOAT;if(n===1016)return i.HALF_FLOAT;if(n===1021)return i.ALPHA;if(n===1022)return i.RGB;if(n===1023)return i.RGBA;if(n===1026)return i.DEPTH_COMPONENT;if(n===1027)return i.DEPTH_STENCIL;if(n===1028)return i.RED;if(n===1029)return i.RED_INTEGER;if(n===1030)return i.RG;if(n===1031)return i.RG_INTEGER;if(n===1033)return i.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(a===_t)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===33776)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===33776)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===35840)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===36196||n===37492)return a===_t?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===37496)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return s.COMPRESSED_R11_EAC;if(n===37489)return s.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return s.COMPRESSED_RG11_EAC;if(n===37491)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===37808)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===_t?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===36492)return a===_t?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===36283)return s.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const gg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_g=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class xg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Tl(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Zn({vertexShader:gg,fragmentShader:_g,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new kt(new xn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class vg extends xi{constructor(e,t){super();const n=this;let r=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",m=new xg,g={},y=t.getContextAttributes();let v=null,M=null;const E=[],S=[],_=new se;let b=null,R=null;const A=new vn;A.viewport=new ft;const C=new vn;C.viewport=new ft;const L=[A,C],B=new hd;let I=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ie=E[q];return ie===void 0&&(ie=new ya,E[q]=ie),ie.getTargetRaySpace()},this.getControllerGrip=function(q){let ie=E[q];return ie===void 0&&(ie=new ya,E[q]=ie),ie.getGripSpace()},this.getHand=function(q){let ie=E[q];return ie===void 0&&(ie=new ya,E[q]=ie),ie.getHandSpace()};function k(q){const ie=S.indexOf(q.inputSource);if(ie===-1)return;const xe=E[ie];xe!==void 0&&(xe.update(q.inputSource,q.frame,c||a),xe.dispatchEvent({type:q.type,data:q.inputSource}))}function z(){r.removeEventListener("select",k),r.removeEventListener("selectstart",k),r.removeEventListener("selectend",k),r.removeEventListener("squeeze",k),r.removeEventListener("squeezestart",k),r.removeEventListener("squeezeend",k),r.removeEventListener("end",z),r.removeEventListener("inputsourceschange",K);for(let q=0;q<E.length;q++){const ie=S[q];ie!==null&&(S[q]=null,E[q].disconnect(ie))}I=null,U=null,m.reset();for(const q in g)delete g[q];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,M=null,Ee.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(_.width,_.height,!1),R!==null){const q=R.camera;q.fov=R.fov,q.zoom=R.zoom,q.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){s=q,n.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(q){if(r=q,r!==null){if(v=e.getRenderTarget(),r.addEventListener("select",k),r.addEventListener("selectstart",k),r.addEventListener("selectend",k),r.addEventListener("squeeze",k),r.addEventListener("squeezestart",k),r.addEventListener("squeezeend",k),r.addEventListener("end",z),r.addEventListener("inputsourceschange",K),y.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let xe=null,ue=null,pe=null;y.depth&&(pe=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,xe=y.stencil?1027:1026,ue=y.stencil?1020:1014);const Ne={colorFormat:t.RGBA8,depthFormat:pe,scaleFactor:s};u=this.getBinding(),d=u.createProjectionLayer(Ne),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),M=new Nn(d.textureWidth,d.textureHeight,{format:1023,type:1009,depthTexture:new ji(d.textureWidth,d.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,xe),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const xe={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,t,xe),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new Nn(f.framebufferWidth,f.framebufferHeight,{format:1023,type:1009,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),Ee.setContext(r),Ee.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function K(q){for(let ie=0;ie<q.removed.length;ie++){const xe=q.removed[ie],ue=S.indexOf(xe);ue>=0&&(S[ue]=null,E[ue].disconnect(xe))}for(let ie=0;ie<q.added.length;ie++){const xe=q.added[ie];let ue=S.indexOf(xe);if(ue===-1){for(let Ne=0;Ne<E.length;Ne++)if(Ne>=S.length){S.push(xe),ue=Ne;break}else if(S[Ne]===null){S[Ne]=xe,ue=Ne;break}if(ue===-1)break}const pe=E[ue];pe&&pe.connect(xe)}}function G(q,ie){ie===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(ie.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(r===null)return;let ie=q.near,xe=q.far;m.texture!==null&&(m.depthNear>0&&(ie=m.depthNear),m.depthFar>0&&(xe=m.depthFar)),B.near=C.near=A.near=ie,B.far=C.far=A.far=xe,(I!==B.near||U!==B.far)&&(r.updateRenderState({depthNear:B.near,depthFar:B.far}),I=B.near,U=B.far),B.layers.mask=q.layers.mask|6,A.layers.mask=B.layers.mask&-5,C.layers.mask=B.layers.mask&-3;const ue=q.parent,pe=B.cameras;G(B,ue);for(let Ne=0;Ne<pe.length;Ne++)G(pe[Ne],ue);B.projectionMatrix.copy(A.projectionMatrix),B.projectionMatrixInverse.copy(A.projectionMatrixInverse),R===null&&q.isPerspectiveCamera&&(R={camera:q,fov:q.fov,zoom:q.zoom}),H(q,B,ue)};function H(q,ie,xe){xe===null?q.matrix.copy(ie.matrixWorld):(q.matrix.copy(xe.matrixWorld),q.matrix.invert(),q.matrix.multiply(ie.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ie.projectionMatrix),q.projectionMatrixInverse.copy(ie.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Sr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(q){l=q,d!==null&&(d.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(B)},this.getCameraTexture=function(q){return g[q]};let Z=null;function ae(q,ie){if(h=ie.getViewerPose(c||a),p=ie,h!==null){const xe=h.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let ue=!1;xe.length!==B.cameras.length&&(B.cameras.length=0,ue=!0);for(let Ue=0;Ue<xe.length;Ue++){const Ve=xe[Ue];let Ze=null;if(f!==null)Ze=f.getViewport(Ve);else{const le=u.getViewSubImage(d,Ve);Ze=le.viewport,Ue===0&&(e.setRenderTargetTextures(M,le.colorTexture,le.depthStencilTexture),e.setRenderTarget(M))}let te=L[Ue];te===void 0&&(te=new vn,te.layers.enable(Ue),te.viewport=new ft,L[Ue]=te),te.matrix.fromArray(Ve.transform.matrix),te.matrix.decompose(te.position,te.quaternion,te.scale),te.projectionMatrix.fromArray(Ve.projectionMatrix),te.projectionMatrixInverse.copy(te.projectionMatrix).invert(),te.viewport.set(Ze.x,Ze.y,Ze.width,Ze.height),Ue===0&&(B.matrix.copy(te.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),ue===!0&&B.cameras.push(te)}const pe=r.enabledFeatures;if(pe&&pe.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&x){u=n.getBinding();const Ue=u.getDepthInformation(xe[0]);Ue&&Ue.isValid&&Ue.texture&&m.init(Ue,r.renderState)}if(pe&&pe.includes("camera-access")&&x){e.state.unbindTexture(),u=n.getBinding();for(let Ue=0;Ue<xe.length;Ue++){const Ve=xe[Ue].camera;if(Ve){let Ze=g[Ve];Ze||(Ze=new Tl,g[Ve]=Ze);const te=u.getCameraImage(Ve);Ze.sourceTexture=te}}}}for(let xe=0;xe<E.length;xe++){const ue=S[xe],pe=E[xe];ue!==null&&pe!==void 0&&pe.update(ue,ie,c||a)}Z&&Z(q,ie),ie.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ie}),p=null}const Ee=new nc;Ee.setAnimationLoop(ae),this.setAnimationLoop=function(q){Z=q},this.dispose=function(){}}}const yg=new qe,Dc=new Xe;Dc.set(-1,0,0,0,1,0,0,0,1);function Sg(i,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Wl(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function r(m,g,y,v,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?s(m,g):g.isMeshLambertMaterial?(s(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(s(m,g),u(m,g)):g.isMeshPhongMaterial?(s(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(s(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,M)):g.isMeshMatcapMaterial?(s(m,g),p(m,g)):g.isMeshDepthMaterial?s(m,g):g.isMeshDistanceMaterial?(s(m,g),x(m,g)):g.isMeshNormalMaterial?s(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?l(m,g,y,v):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function s(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===1&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===1&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const y=e.get(g),v=y.envMap,M=y.envMapRotation;v&&(m.envMap.value=v,m.envMapRotation.value.setFromMatrix4(yg.makeRotationFromEuler(M)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Dc),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,y,v){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=v*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===1&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){const y=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function Mg(i,e,t,n){let r={},s={};function a(y,v){const M=v.program;n.uniformBlockBinding(y,M,r[y.id])}function o(y,v){let M=r[y.id];M===void 0&&(p(y),M=l(y),r[y.id]=M,y.addEventListener("dispose",m));const E=v.program;n.updateUBOMapping(y,E);const S=e.render.frame;s[y.id]!==S&&(c(y),s[y.id]=S)}function l(y){const v=i.createBuffer(),M=y.__size,E=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,M,E),i.bindBuffer(i.UNIFORM_BUFFER,null),v}function c(y){const v=r[y.id],M=y.uniforms,E=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let S=0,_=M.length;S<_;S++){const b=M[S];if(Array.isArray(b))for(let R=0,A=b.length;R<A;R++)h(b[R],S,R,E);else h(b,S,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,v,M,E){if(d(y,v,M,E)===!0){const S=y.__offset,_=y.value;if(Array.isArray(_)){let b=0;for(let R=0;R<_.length;R++){const A=_[R],C=x(A,!0);u(A,y.__data,b),b+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,S,y.__data)}}function u(y,v,M){typeof y=="number"||typeof y=="boolean"?v[M]=y:y.isMatrix3?(v[M]=y.elements[0],v[M+1]=y.elements[1],v[M+2]=y.elements[2],v[M+3]=0,v[M+4]=y.elements[3],v[M+5]=y.elements[4],v[M+6]=y.elements[5],v[M+7]=0,v[M+8]=y.elements[6],v[M+9]=y.elements[7],v[M+10]=y.elements[8],v[M+11]=0):ArrayBuffer.isView(y)?v.set(y.subarray(0,v.length-M),M):y.toArray(v,M)}function d(y,v,M,E){const S=y.value,_=v+"_"+M;if(Array.isArray(S)){E[_]===void 0&&(E[_]=[]);const b=E[_];let R=!1;for(let A=0;A<S.length;A++)f(S[A],b,A)===!0&&(R=!0);return R}return f(S,E,_)}function f(y,v,M){if(v[M]===void 0)return typeof y=="number"||typeof y=="boolean"?v[M]=y:ArrayBuffer.isView(y)?v[M]=y.slice():v[M]=y.clone(),!0;{const E=v[M];if(typeof y=="number"||typeof y=="boolean"){if(E!==y)return v[M]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(E.equals(y)===!1)return E.copy(y),!0}}return!1}function p(y){const v=y.uniforms;let M=0;const E=16;for(let _=0,b=v.length;_<b;_++){const R=Array.isArray(v[_])?v[_]:[v[_]];for(let A=0,C=R.length;A<C;A++){const L=R[A],B=Array.isArray(L.value)?L.value:[L.value],I=Array.isArray(v[_])||Array.isArray(L.value);let U=M;for(let z=0,K=B.length;z<K;z++){const G=B[z],H=x(G,I),Z=M%E,ae=Z%H.boundary,Ee=Z+ae;M+=ae,Ee!==0&&E-Ee<H.storage&&(M+=E-Ee),z===0&&(U=M),M+=H.storage}const k=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new k((M-U)/Float32Array.BYTES_PER_ELEMENT),L.__offset=U}}const S=M%E;return S>0&&(M+=E-S),y.__size=M,y.__cache={},this}function x(y,v){const M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=16,M.storage=48):y.isMatrix4?(M.boundary=16,M.storage=64):y.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(M.boundary=16,M.storage=y.byteLength):He("WebGLRenderer: Unsupported uniform value type.",y),v===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(y){const v=y.target;v.removeEventListener("dispose",m),i.deleteBuffer(r[v.id]),delete r[v.id],delete s[v.id]}function g(){for(const y in r)i.deleteBuffer(r[y]);r={},s={}}return{bind:a,update:o,dispose:g}}const bg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let zn=null;function wg(){return zn===null&&(zn=new Ns(bg,16,16,1030,1016),zn.name="DFG_LUT",zn.minFilter=1006,zn.magFilter=1006,zn.wrapS=1001,zn.wrapT=1001,zn.generateMipmaps=!1,zn.needsUpdate=!0),zn}class Tg{constructor(e={}){const{canvas:t=Lh(),context:n=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=1009}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const x=f,m=new Set([1033,1031,1029]),g=new Set([1009,1014,1012,1020,1017,1018]),y=new Uint32Array(4),v=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]};let E=null,S=null;const _=[],b=[];let R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const A=this;let C=!1,L=null,B=null,I=null,U=null;this._outputColorSpace=Ot;let k=0,z=0,K=null,G=-1,H=null;const Z=new ft,ae=new ft;let Ee=null;const q=new Be(0);let ie=0,xe=t.width,ue=t.height,pe=1,Ne=null,gt=null;const Ue=new ft(0,0,xe,ue),Ve=new ft(0,0,xe,ue);let Ze=!1;const te=new Ti,le=new Ha;let re=!1,Ae=!1;const Me=new qe,Je=new D,Fe=new ft,nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let it=!1;function pt(){return K===null?pe:1}let O=n;function Ft(T,F){return t.getContext(T,F)}let tt,vt,ve,Ct,Ge,We,P,w,W,oe,ne,de,ye,Q,j,me,N,ee,J,ge,he,fe,Oe;try{const T={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r187"),t.addEventListener("webglcontextlost",ze,!1),t.addEventListener("webglcontextrestored",$e,!1),t.addEventListener("webglcontextcreationerror",we,!1),O===null){const F="webgl2";if(O=Ft(F,T),O===null)throw Ft(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}je()}catch(T){throw t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",$e,!1),t.removeEventListener("webglcontextcreationerror",we,!1),ut("WebGLRenderer: "+T.message),T}function je(){tt=new Rp(O),tt.init(),he=new mg(O,tt),vt=new _p(O,tt,e,he),ve=new fg(O,tt),vt.reversedDepthBuffer&&d&&ve.buffers.depth.setReversed(!0),B=O.createFramebuffer(),I=O.createFramebuffer(),U=O.createFramebuffer(),Ct=new Ip(O),Ge=new jm,We=new pg(O,tt,ve,Ge,vt,he,Ct),P=new Ap(A),w=new dd(O),fe=new mp(O,w),W=new Cp(O,w,Ct,fe),oe=new Dp(O,W,w,fe,Ct),ee=new Lp(O,vt,We),j=new xp(Ge),ne=new Qm(A,P,tt,vt,fe,j),de=new Sg(A,Ge),ye=new tg,Q=new og(tt),N=new pp(A,P,ve,oe,p,l),me=new dg(A,oe,vt),Oe=new Mg(O,Ct,vt,ve),J=new gp(O,tt,Ct),ge=new Pp(O,tt,Ct),Ct.programs=ne.programs,A.capabilities=vt,A.extensions=tt,A.properties=Ge,A.renderLists=ye,A.shadowMap=me,A.state=ve,A.info=Ct}x!==1009&&(R=new Fp(x,t.width,t.height,o,r,s));const ce=new vg(A,O);this.xr=ce,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const T=tt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=tt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return pe},this.setPixelRatio=function(T){T!==void 0&&(pe=T,this.setSize(xe,ue,!1))},this.getSize=function(T){return T.set(xe,ue)},this.setSize=function(T,F,Y=!0){if(ce.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}xe=T,ue=F,t.width=Math.floor(T*pe),t.height=Math.floor(F*pe),Y===!0&&(t.style.width=T+"px",t.style.height=F+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,F)},this.getDrawingBufferSize=function(T){return T.set(xe*pe,ue*pe).floor()},this.setDrawingBufferSize=function(T,F,Y){xe=T,ue=F,pe=Y,t.width=Math.floor(T*Y),t.height=Math.floor(F*Y),this.setViewport(0,0,T,F)},this.setEffects=function(T){if(x===1009){ut("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let F=0;F<T.length;F++)if(T[F].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(Z)},this.getViewport=function(T){return T.copy(Ue)},this.setViewport=function(T,F,Y,V){T.isVector4?Ue.set(T.x,T.y,T.z,T.w):Ue.set(T,F,Y,V),ve.viewport(Z.copy(Ue).multiplyScalar(pt()).round())},this.getScissor=function(T){return T.copy(Ve)},this.setScissor=function(T,F,Y,V){T.isVector4?Ve.set(T.x,T.y,T.z,T.w):Ve.set(T,F,Y,V),ve.scissor(ae.copy(Ve).multiplyScalar(pt()).round())},this.getScissorTest=function(){return Ze},this.setScissorTest=function(T){ve.setScissorTest(Ze=T)},this.setOpaqueSort=function(T){Ne=T},this.setTransparentSort=function(T){gt=T},this.getClearColor=function(T){return T.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(T=!0,F=!0,Y=!0){let V=0;if(T){let X=!1;if(K!==null){const Se=K.texture.format;X=m.has(Se)}if(X){const Se=K.texture.type,Ce=g.has(Se),_e=N.getClearColor(),Te=N.getClearAlpha(),De=_e.r,Ke=_e.g,rt=_e.b;Ce?(y[0]=De,y[1]=Ke,y[2]=rt,y[3]=Te,O.clearBufferuiv(O.COLOR,0,y)):(v[0]=De,v[1]=Ke,v[2]=rt,v[3]=Te,O.clearBufferiv(O.COLOR,0,v))}else V|=O.COLOR_BUFFER_BIT}F&&(V|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(V|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&O.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),L=T},this.dispose=function(){t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",$e,!1),t.removeEventListener("webglcontextcreationerror",we,!1),N.dispose(),ye.dispose(),Q.dispose(),We.dispose(),Ge.dispose(),P.dispose(),oe.dispose(),W.dispose(),fe.dispose(),Oe.dispose(),ne.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",yh),ce.removeEventListener("sessionend",Sh),Di.stop()};function ze(T){T.preventDefault(),hs("WebGLRenderer: Context Lost."),C=!0}function $e(){hs("WebGLRenderer: Context Restored."),C=!1;const T=Ct.autoReset,F=me.enabled,Y=me.autoUpdate,V=me.needsUpdate,X=me.type;je(),Ct.autoReset=T,me.enabled=F,me.autoUpdate=Y,me.needsUpdate=V,me.type=X}function we(T){ut("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function xt(T){const F=T.target;F.removeEventListener("dispose",xt),Ht(F)}function Ht(T){gi(T),Ge.remove(T)}function gi(T){const F=Ge.get(T).programs;F!==void 0&&(F.forEach(function(Y){ne.releaseProgram(Y)}),T.isShaderMaterial&&ne.releaseShaderCache(T))}this.renderBufferDirect=function(T,F,Y,V,X,Se){F===null&&(F=nt);const Ce=X.isMesh&&X.matrixWorld.determinantAffine()<0,_e=y_(T,F,Y,V,X);ve.setMaterial(V,Ce);let Te=Y.index,De=1;if(V.wireframe===!0){if(Te=W.getWireframeAttribute(Y),Te===void 0)return;De=2}const Ke=Y.drawRange,rt=Y.attributes.position;let Pe=Ke.start*De,st=(Ke.start+Ke.count)*De;Se!==null&&(Pe=Math.max(Pe,Se.start*De),st=Math.min(st,(Se.start+Se.count)*De)),Te!==null?(Pe=Math.max(Pe,0),st=Math.min(st,Te.count)):rt!=null&&(Pe=Math.max(Pe,0),st=Math.min(st,rt.count));const Ut=st-Pe;if(Ut<0||Ut===1/0)return;fe.setup(X,V,_e,Y,Te);let Mt,yt=J;if(Te!==null&&(Mt=w.get(Te),yt=ge,yt.setIndex(Mt)),X.isMesh)V.wireframe===!0?(ve.setLineWidth(V.wireframeLinewidth*pt()),yt.setMode(O.LINES)):yt.setMode(O.TRIANGLES);else if(X.isLine){let en=V.linewidth;en===void 0&&(en=1),ve.setLineWidth(en*pt()),X.isLineSegments?yt.setMode(O.LINES):X.isLineLoop?yt.setMode(O.LINE_LOOP):yt.setMode(O.LINE_STRIP)}else X.isPoints?yt.setMode(O.POINTS):X.isSprite&&yt.setMode(O.TRIANGLES);if(X.isBatchedMesh)if(tt.get("WEBGL_multi_draw"))yt.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{const en=X._multiDrawStarts,Ie=X._multiDrawCounts,ln=X._multiDrawCount,mt=Te?w.get(Te).bytesPerElement:1,Ni=Ge.get(V).currentProgram.getUniforms();for(let tn=0;tn<ln;tn++)Ni.setValue(O,"_gl_DrawID",tn),yt.render(en[tn]/mt,Ie[tn])}else if(X.isInstancedMesh)yt.renderInstances(Pe,Ut,X.count);else if(Y.isInstancedBufferGeometry){const en=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,Ie=Math.min(Y.instanceCount,en);yt.renderInstances(Pe,Ut,Ie)}else yt.render(Pe,Ut)};function vh(T,F,Y,V){L!==null&&T.isNodeMaterial&&L.setObject(V,T),re===!0&&j.setState(T,Y,!1),T.transparent===!0&&T.side===2&&T.forceSinglePass===!1?(T.side=1,T.needsUpdate=!0,as(T,F,V),T.side=0,T.needsUpdate=!0,as(T,F,V),T.side=2):as(T,F,V)}this.compile=function(T,F,Y=null){Y===null&&(Y=T),L!==null&&L.renderStart(T,F,Y),S=Q.get(Y),S.init(F),b.push(S),Y.traverseVisible(function(X){X.isLight&&X.layers.test(F.layers)&&(S.pushLight(X),X.castShadow&&S.pushShadow(X))}),T!==Y&&T.traverseVisible(function(X){X.isLight&&X.layers.test(F.layers)&&(S.pushLight(X),X.castShadow&&S.pushShadow(X))}),S.setupLights(),L!==null&&L.updateLights(S.state.lightsArray),Ae=this.localClippingEnabled,re=j.init(this.clippingPlanes,Ae),re===!0&&j.setGlobalState(this.clippingPlanes,F),L!==null&&me.render(S.state.shadowsArray,Y,F);const V=new Set;return T.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;const Se=X.material;if(Se)if(Array.isArray(Se))for(let Ce=0;Ce<Se.length;Ce++){const _e=Se[Ce];vh(_e,Y,F,X),V.add(_e)}else vh(Se,Y,F,X),V.add(Se)}),S=b.pop(),L!==null&&L.renderEnd(),V},this.compileAsync=function(T,F,Y=null){const V=this.compile(T,F,Y);return new Promise(X=>{function Se(){if(V.forEach(function(Ce){const Te=Ge.get(Ce).currentProgram;(Te===void 0||Te.isReady())&&V.delete(Ce)}),V.size===0){X(T);return}setTimeout(Se,10)}tt.get("KHR_parallel_shader_compile")!==null?Se():setTimeout(Se,10)})};let Oo=null;function x_(T){Oo&&Oo(T)}function yh(){Di.stop()}function Sh(){Di.start()}const Di=new nc;Di.setAnimationLoop(x_),typeof self<"u"&&Di.setContext(self),this.setAnimationLoop=function(T){Oo=T,ce.setAnimationLoop(T),T===null?Di.stop():Di.start()},ce.addEventListener("sessionstart",yh),ce.addEventListener("sessionend",Sh),this.render=function(T,F){if(F!==void 0&&F.isCamera!==!0){ut("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;L!==null&&L.renderStart(T,F);const Y=ce.enabled===!0&&ce.isPresenting===!0,V=R!==null&&(K===null||Y)&&R.begin(A,K);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(F),F=ce.getCamera()),T.isScene===!0&&T.onBeforeRender(A,T,F,K),S=Q.get(T,b.length),S.init(F),S.state.textureUnits=We.getTextureUnits(),b.push(S),Me.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?le.setFromArrayCamera(F):te.setFromProjectionMatrix(Me,2e3,F.reversedDepth),Ae=this.localClippingEnabled,re=j.init(this.clippingPlanes,Ae),E=ye.get(T,_.length),E.init(),_.push(E),this.info.render.frame++,ce.enabled===!0&&ce.isPresenting===!0){const Ce=A.xr.getDepthSensingMesh();Ce!==null&&ko(Ce,F,-1/0,A.sortObjects)}ko(T,F,0,A.sortObjects),E.finish(),L!==null&&L.updateLights(S.state.lightsArray),A.sortObjects===!0&&E.sort(Ne,gt),it=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,it&&N.addToRenderList(E,T),this.info.autoReset===!0&&this.info.reset(),re===!0&&j.beginShadows();const X=S.state.shadowsArray;if(me.render(X,T,F),re===!0&&j.endShadows(),(V&&R.hasRenderPass())===!1){const Ce=E.opaque,_e=E.transmissive;if(S.setupLights(),F.isArrayCamera){const Te=F.cameras;if(_e.length>0)for(let De=0,Ke=Te.length;De<Ke;De++){const rt=Te[De];bh(Ce,_e,T,rt)}it&&N.render(T);for(let De=0,Ke=Te.length;De<Ke;De++){const rt=Te[De];Mh(E,T,rt,rt.viewport)}}else _e.length>0&&bh(Ce,_e,T,F),it&&N.render(T),Mh(E,T,F)}K!==null&&z===0&&(We.updateMultisampleRenderTarget(K),We.updateRenderTargetMipmap(K)),V&&R.end(A),T.isScene===!0&&T.onAfterRender(A,T,F),fe.resetDefaultState(),G=-1,H=null,b.pop(),b.length>0?(S=b[b.length-1],We.setTextureUnits(S.state.textureUnits),re===!0&&j.setGlobalState(A.clippingPlanes,S.state.camera)):S=null,_.pop(),_.length>0?E=_[_.length-1]:E=null,L!==null&&L.renderEnd()};function ko(T,F,Y,V){if(T.visible===!1)return;if(T.layers.test(F.layers)){if(T.isGroup)Y=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(F);else if(T.isLight)S.pushLight(T),T.castShadow&&S.pushShadow(T);else if(T.isSprite){const Ce=F.isArrayCamera?le:te;if(!T.frustumCulled||T.intersectsFrustum(Ce)){V&&Fe.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Me);const _e=oe.update(T),Te=T.material;Te.visible&&E.push(T,_e,Te,Y,Fe.z,null,F)}}else if(T.isMesh||T.isLine||T.isPoints){const Ce=F.isArrayCamera?le:te;if(!T.frustumCulled||T.intersectsFrustum(Ce)){const _e=oe.update(T),Te=T.material;if(V&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Fe.copy(T.boundingSphere.center)):(_e.boundingSphere===null&&_e.computeBoundingSphere(),Fe.copy(_e.boundingSphere.center)),Fe.applyMatrix4(T.matrixWorld).applyMatrix4(Me)),Array.isArray(Te)){const De=_e.groups;for(let Ke=0,rt=De.length;Ke<rt;Ke++){const Pe=De[Ke],st=Te[Pe.materialIndex];st&&st.visible&&E.push(T,_e,st,Y,Fe.z,Pe,F)}}else Te.visible&&E.push(T,_e,Te,Y,Fe.z,null,F)}}}const Se=T.children;for(let Ce=0,_e=Se.length;Ce<_e;Ce++)ko(Se[Ce],F,Y,V)}function Mh(T,F,Y,V){const{opaque:X,transmissive:Se,transparent:Ce}=T;S.setupLightsView(Y),re===!0&&j.setGlobalState(A.clippingPlanes,Y),V&&ve.viewport(Z.copy(V)),X.length>0&&la(X,F,Y),Se.length>0&&la(Se,F,Y),Ce.length>0&&la(Ce,F,Y),ve.buffers.depth.setTest(!0),ve.buffers.depth.setMask(!0),ve.buffers.color.setMask(!0),ve.setPolygonOffset(!1)}function bh(T,F,Y,V){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[V.id]===void 0){const Pe=tt.has("EXT_color_buffer_half_float")||tt.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[V.id]=new Nn(1,1,{generateMipmaps:!0,type:Pe?1016:1009,minFilter:1008,samples:Math.max(4,vt.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:at.workingColorSpace})}const Se=S.state.transmissionRenderTarget[V.id],Ce=V.viewport||Z;Se.setSize(Ce.z*A.transmissionResolutionScale,Ce.w*A.transmissionResolutionScale);const _e=A.getRenderTarget(),Te=A.getActiveCubeFace(),De=A.getActiveMipmapLevel();A.setRenderTarget(Se),A.getClearColor(q),ie=A.getClearAlpha(),ie<1&&A.setClearColor(16777215,.5),A.clear(),it&&N.render(Y);const Ke=A.toneMapping;A.toneMapping=0;const rt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),S.setupLightsView(V),re===!0&&j.setGlobalState(A.clippingPlanes,V),la(T,Y,V),We.updateMultisampleRenderTarget(Se),We.updateRenderTargetMipmap(Se),tt.has("WEBGL_multisampled_render_to_texture")===!1){let Pe=!1;for(let st=0,Ut=F.length;st<Ut;st++){const Mt=F[st],{object:yt,geometry:en,material:Ie,group:ln}=Mt;if(Ie.side===2&&yt.layers.test(V.layers)){const mt=Ie.side;Ie.side=1,Ie.needsUpdate=!0,wh(yt,Y,V,en,Ie,ln),Ie.side=mt,Ie.needsUpdate=!0,Pe=!0}}Pe===!0&&(We.updateMultisampleRenderTarget(Se),We.updateRenderTargetMipmap(Se))}A.setRenderTarget(_e,Te,De),A.setClearColor(q,ie),rt!==void 0&&(V.viewport=rt),A.toneMapping=Ke}function la(T,F,Y){const V=F.isScene===!0?F.overrideMaterial:null;for(let X=0,Se=T.length;X<Se;X++){const Ce=T[X],{object:_e,geometry:Te,group:De}=Ce;let Ke=Ce.material;Ke.allowOverride===!0&&V!==null&&(Ke=V),_e.layers.test(Y.layers)&&wh(_e,F,Y,Te,Ke,De)}}function wh(T,F,Y,V,X,Se){L!==null&&X.isNodeMaterial&&L.setObject(T,X),T.onBeforeRender(A,F,Y,V,X,Se),T.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),X.onBeforeRender(A,F,Y,V,T,Se),X.transparent===!0&&X.side===2&&X.forceSinglePass===!1?(X.side=1,X.needsUpdate=!0,A.renderBufferDirect(Y,F,V,X,T,Se),X.side=0,X.needsUpdate=!0,A.renderBufferDirect(Y,F,V,X,T,Se),X.side=2):A.renderBufferDirect(Y,F,V,X,T,Se),T.onAfterRender(A,F,Y,V,X,Se)}function Th(T){let F=0;for(const Y of T)Y.texture!==null&&F++;return F}function as(T,F,Y){F.isScene!==!0&&(F=nt);const V=Ge.get(T),X=S.state.lights,Se=S.state.shadowsArray,Ce=X.state.version,_e=ne.getParameters(T,X.state,Se,F,Y,S.state.lightProbeGridArray),Te=ne.getProgramCacheKey(_e);let De=V.programs;V.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?F.environment:null,V.fog=F.fog;const Ke=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;V.envMap=P.get(T.envMap||V.environment,Ke),V.envMapRotation=V.environment!==null&&T.envMap===null?F.environmentRotation:T.envMapRotation,De===void 0&&(T.addEventListener("dispose",xt),De=new Map,V.programs=De,V.programVariants=new Map);let rt=De.get(Te);if(rt!==void 0){if(V.currentProgram===rt&&V.lightsStateVersion===Ce)return Ah(T,_e),rt}else _e.uniforms=ne.getUniforms(T),L!==null&&T.isNodeMaterial&&L.build(T,Y,_e),T.onBeforeCompile(_e,A),rt=ne.acquireProgram(_e,Te),De.set(Te,rt),V.uniforms=_e.uniforms;const Pe=V.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Pe.clippingPlanes=j.uniform),Ah(T,_e),V.needsLights=M_(T),V.lightsStateVersion=Ce,V.needsLights&&(Pe.ambientLightColor.value=X.state.ambient,Pe.lightProbe.value=X.state.probe,Pe.sunLights.value=X.state.sun,Pe.sunLightShadows.value=X.state.sunShadow,Pe.directionalLights.value=X.state.directional,Pe.directionalLightShadows.value=X.state.directionalShadow,Pe.spotLights.value=X.state.spot,Pe.spotLightShadows.value=X.state.spotShadow,Pe.rectAreaLights.value=X.state.rectArea,Pe.ltc_1.value=X.state.rectAreaLTC1,Pe.ltc_2.value=X.state.rectAreaLTC2,Pe.pointLights.value=X.state.point,Pe.pointLightShadows.value=X.state.pointShadow,Pe.hemisphereLights.value=X.state.hemi,Pe.sunShadowMatrix.value=X.state.sunShadowMatrix,Pe.sunShadowCascade.value=X.state.sunShadowCascade,Pe.directionalShadowMatrix.value=X.state.directionalShadowMatrix,Pe.spotLightMatrix.value=X.state.spotLightMatrix,Pe.spotLightMap.value=X.state.spotLightMap,Pe.pointShadowMatrix.value=X.state.pointShadowMatrix),V.numLightProbeGrids=Th(S.state.lightProbeGridArray),V.currentProgram=rt,V.uniformsList=null,rt}function v_(T,F,Y,V,X){const Se=Ge.get(T),Ce=Se.currentProgram.id+","+V+","+X;let _e=Se.programVariants.get(Ce);return _e===void 0?(_e=as(T,F,Y),Se.programVariants.set(Ce,_e)):(Se.currentProgram=_e,Se.uniformsList=null,Se.outputColorSpace=V,Se.toneMapping=X),_e}function Eh(T){if(T.uniformsList===null){const F=T.currentProgram.getUniforms();T.uniformsList=Ks.seqWithValue(F.seq,T.uniforms)}return T.uniformsList}function Ah(T,F){const Y=Ge.get(T);Y.outputColorSpace=F.outputColorSpace,Y.batching=F.batching,Y.batchingColor=F.batchingColor,Y.instancing=F.instancing,Y.instancingColor=F.instancingColor,Y.instancingMorph=F.instancingMorph,Y.skinning=F.skinning,Y.morphTargets=F.morphTargets,Y.morphNormals=F.morphNormals,Y.morphColors=F.morphColors,Y.morphTargetsCount=F.morphTargetsCount,Y.numClippingPlanes=F.numClippingPlanes,Y.numIntersection=F.numClipIntersection,Y.vertexAlphas=F.vertexAlphas,Y.vertexTangents=F.vertexTangents,Y.toneMapping=F.toneMapping}function y_(T,F,Y,V,X){F.isScene!==!0&&(F=nt),We.resetTextureUnits();const Se=F.fog,Ce=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?F.environment:null,_e=K===null?A.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:at.workingColorSpace,Te=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,De=P.get(V.envMap||Ce,Te),Ke=V.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,rt=!!Y.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Pe=!!Y.morphAttributes.position,st=!!Y.morphAttributes.normal,Ut=!!Y.morphAttributes.color;let Mt=0;V.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Mt=A.toneMapping);const yt=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,en=yt!==void 0?yt.length:0,Ie=Ge.get(V),ln=S.state.lights;if(re===!0&&(Ae===!0||T!==H)){const At=T===H&&V.id===G;j.setState(V,T,At)}let mt=!1,Ni=!1;V.version===Ie.__version?Ie.needsLights&&Ie.lightsStateVersion!==ln.state.version||X.isBatchedMesh&&Ie.batching===!1||!X.isBatchedMesh&&Ie.batching===!0||X.isBatchedMesh&&Ie.batchingColor===!0&&X._colorsTexture===null||X.isBatchedMesh&&Ie.batchingColor===!1&&X._colorsTexture!==null||X.isInstancedMesh&&Ie.instancing===!1||!X.isInstancedMesh&&Ie.instancing===!0||X.isSkinnedMesh&&Ie.skinning===!1||!X.isSkinnedMesh&&Ie.skinning===!0||X.isInstancedMesh&&Ie.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Ie.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Ie.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Ie.instancingMorph===!1&&X.morphTexture!==null||Ie.envMap!==De||V.fog===!0&&Ie.fog!==Se||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==j.numPlanes||Ie.numIntersection!==j.numIntersection)||Ie.vertexAlphas!==Ke||Ie.vertexTangents!==rt||Ie.morphTargets!==Pe||Ie.morphNormals!==st||Ie.morphColors!==Ut||Ie.morphTargetsCount!==en||Ie.numLightProbeGrids!==Th(S.state.lightProbeGridArray)?mt=!0:(Ie.outputColorSpace!==_e||Ie.toneMapping!==Mt)&&(Ni=!0):(mt=!0,Ie.__version=V.version);let tn=Ie.currentProgram;(mt===!0||Ni===!0)&&(tn=Ni===!0?v_(V,F,X,_e,Mt):as(V,F,X),L&&V.isNodeMaterial&&L.onUpdateProgram(V,tn,Ie));let ca=!1,_i=!1,Fi=!1;const dt=tn.getUniforms(),Kt=Ie.uniforms;if(ve.useProgram(tn.program)&&(ca=!0,_i=!0,Fi=!0),V.id!==G&&(G=V.id,_i=!0),ca||H!==T){ve.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),dt.setValue(O,"projectionMatrix",T.projectionMatrix),dt.setValue(O,"viewMatrix",T.matrixWorldInverse);const Vt=dt.map.cameraPosition;Vt!==void 0&&Vt.setValue(O,Je.setFromMatrixPosition(T.matrixWorld)),vt.logarithmicDepthBuffer&&dt.setValue(O,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&dt.setValue(O,"isOrthographic",T.isOrthographicCamera===!0),H!==T&&(H=T,_i=!0,Fi=!0)}if(Ie.needsLights&&(ln.state.sunShadowMap.length>0&&dt.setValue(O,"sunShadowMap",ln.state.sunShadowMap,We),ln.state.directionalShadowMap.length>0&&dt.setValue(O,"directionalShadowMap",ln.state.directionalShadowMap,We),ln.state.spotShadowMap.length>0&&dt.setValue(O,"spotShadowMap",ln.state.spotShadowMap,We),ln.state.pointShadowMap.length>0&&dt.setValue(O,"pointShadowMap",ln.state.pointShadowMap,We)),X.isSkinnedMesh){dt.setOptional(O,X,"bindMatrix"),dt.setOptional(O,X,"bindMatrixInverse");const At=X.skeleton;At&&(At.boneTexture===null&&At.computeBoneTexture(),dt.setValue(O,"boneTexture",At.boneTexture,We))}X.isBatchedMesh&&(dt.setOptional(O,X,"batchingTexture"),dt.setValue(O,"batchingTexture",X._matricesTexture,We),dt.setOptional(O,X,"batchingIdTexture"),dt.setValue(O,"batchingIdTexture",X._indirectTexture,We),dt.setOptional(O,X,"batchingColorTexture"),X._colorsTexture!==null&&dt.setValue(O,"batchingColorTexture",X._colorsTexture,We));const Ln=Y.morphAttributes;if((Ln.position!==void 0||Ln.normal!==void 0||Ln.color!==void 0)&&ee.update(X,Y,tn),(_i||Ie.receiveShadow!==X.receiveShadow)&&(Ie.receiveShadow=X.receiveShadow,dt.setValue(O,"receiveShadow",X.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&F.environment!==null&&(Kt.envMapIntensity.value=F.environmentIntensity),Kt.dfgLUT!==void 0&&(Kt.dfgLUT.value=wg()),_i){if(dt.setValue(O,"toneMappingExposure",A.toneMappingExposure),Ie.needsLights&&S_(Kt,Fi),Se&&V.fog===!0&&de.refreshFogUniforms(Kt,Se),de.refreshMaterialUniforms(Kt,V,pe,ue,S.state.transmissionRenderTarget[T.id]),Ie.needsLights&&Ie.numLightProbeGrids>0){const At=M;let Vt=0;for(const ii of S.state.lightProbeGridArray)ii.texture!==null&&(At.textures[Vt]=ii.texture,At.min[Vt]=ii.boundingBox.min,At.max[Vt]=ii.boundingBox.max,At.resolution[Vt]=ii.resolution,Vt++);for(const ii in At)At[ii].length=Vt;Kt.probesSH.value=At.textures,Kt.probesMin.value=At.min,Kt.probesMax.value=At.max,Kt.probesResolution.value=At.resolution}Ks.upload(O,Eh(Ie),Kt,We)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Ks.upload(O,Eh(Ie),Kt,We),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&dt.setValue(O,"center",X.center),dt.setValue(O,"modelViewMatrix",X.modelViewMatrix),dt.setValue(O,"normalMatrix",X.normalMatrix),dt.setValue(O,"modelMatrix",X.matrixWorld),V.uniformsGroups!==void 0){const At=V.uniformsGroups;for(let Vt=0,ii=At.length;Vt<ii;Vt++){const Ch=At[Vt];Oe.update(Ch,tn),Oe.bind(Ch,tn)}}return tn}function S_(T,F){T.ambientLightColor.needsUpdate=F,T.lightProbe.needsUpdate=F,T.sunLights.needsUpdate=F,T.sunLightShadows.needsUpdate=F,T.directionalLights.needsUpdate=F,T.directionalLightShadows.needsUpdate=F,T.pointLights.needsUpdate=F,T.pointLightShadows.needsUpdate=F,T.spotLights.needsUpdate=F,T.spotLightShadows.needsUpdate=F,T.rectAreaLights.needsUpdate=F,T.hemisphereLights.needsUpdate=F}function M_(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(T,F,Y){const V=Ge.get(T);V.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Ge.get(T.texture).__webglTexture=F,Ge.get(T.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:Y,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,F){const Y=Ge.get(T);Y.__webglFramebuffer=F,Y.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(T,F=0,Y=0){K=T,k=F,z=Y;let V=null,X=!1,Se=!1;if(T){const _e=Ge.get(T);if(_e.__useDefaultFramebuffer!==void 0){ve.bindFramebuffer(O.FRAMEBUFFER,_e.__webglFramebuffer),Z.copy(T.viewport),ae.copy(T.scissor),Ee=T.scissorTest,ve.viewport(Z),ve.scissor(ae),ve.setScissorTest(Ee),G=-1;return}else if(_e.__webglFramebuffer===void 0)We.setupRenderTarget(T);else if(_e.__hasExternalTextures)We.rebindTextures(T,Ge.get(T.texture).__webglTexture,Ge.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Ke=T.depthTexture;if(_e.__boundDepthTexture!==Ke){if(Ke!==null&&Ge.has(Ke)&&(T.width!==Ke.image.width||T.height!==Ke.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");We.setupDepthRenderbuffer(T)}}const Te=T.texture;(Te.isData3DTexture||Te.isDataArrayTexture||Te.isCompressedArrayTexture)&&(Se=!0);const De=Ge.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(De[F])?V=De[F][Y]:V=De[F],X=!0):T.samples>0&&We.useMultisampledRTT(T)===!1?V=Ge.get(T).__webglMultisampledFramebuffer:Array.isArray(De)?V=De[Y]:V=De,Z.copy(T.viewport),ae.copy(T.scissor),Ee=T.scissorTest}else Z.copy(Ue).multiplyScalar(pe).floor(),ae.copy(Ve).multiplyScalar(pe).floor(),Ee=Ze;if(Y!==0&&(V=B),ve.bindFramebuffer(O.FRAMEBUFFER,V)&&ve.drawBuffers(T,V),ve.viewport(Z),ve.scissor(ae),ve.setScissorTest(Ee),X){const _e=Ge.get(T.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+F,_e.__webglTexture,Y)}else if(Se){const _e=F;for(let Te=0;Te<T.textures.length;Te++){const De=Ge.get(T.textures[Te]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Te,De.__webglTexture,Y,_e)}}else if(T!==null&&Y!==0){const _e=Ge.get(T.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,_e.__webglTexture,Y)}G=-1};function Rh(T){const F=Ge.get(T);return(F.__readFormat!==T.format||F.__readType!==T.type)&&(F.__readFormat=T.format,F.__readType=T.type,F.__formatReadable=vt.textureFormatReadable(T.format),F.__typeReadable=vt.textureTypeReadable(T.type)),F}this.readRenderTargetPixels=function(T,F,Y,V,X,Se,Ce,_e=0){if(!(T&&T.isWebGLRenderTarget)){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Te=Ge.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ce!==void 0&&(Te=Te[Ce],Array.isArray(Te)&&(Te=Te[0])),Te){ve.bindFramebuffer(O.FRAMEBUFFER,Te);try{const De=T.textures[_e],Ke=De.format,rt=De.type;T.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+_e);const Pe=Rh(De);if(Pe.__formatReadable===!1){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Pe.__typeReadable===!1){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=T.width-V&&Y>=0&&Y<=T.height-X&&O.readPixels(F,Y,V,X,he.convert(Ke),he.convert(rt),Se)}finally{const De=K!==null?Ge.get(K).__webglFramebuffer:null;ve.bindFramebuffer(O.FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(T,F,Y,V,X,Se,Ce,_e=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Te=Ge.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ce!==void 0&&(Te=Te[Ce],Array.isArray(Te)&&(Te=Te[0])),Te)if(F>=0&&F<=T.width-V&&Y>=0&&Y<=T.height-X){ve.bindFramebuffer(O.FRAMEBUFFER,Te);const De=T.textures[_e],Ke=De.format,rt=De.type;T.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+_e);const Pe=Rh(De);if(Pe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Pe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const st=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,st),O.bufferData(O.PIXEL_PACK_BUFFER,Se.byteLength,O.STREAM_READ),O.readPixels(F,Y,V,X,he.convert(Ke),he.convert(rt),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null);const Ut=K!==null?Ge.get(K).__webglFramebuffer:null;ve.bindFramebuffer(O.FRAMEBUFFER,Ut);const Mt=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Dh(O,Mt,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,st),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,Se),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(st),O.deleteSync(Mt),Se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,F=null,Y=0){const V=Math.pow(2,-Y),X=Math.floor(T.image.width*V),Se=Math.floor(T.image.height*V),Ce=F!==null?F.x:0,_e=F!==null?F.y:0;We.setTexture2D(T,0),O.copyTexSubImage2D(O.TEXTURE_2D,Y,0,0,Ce,_e,X,Se),ve.unbindTexture()},this.copyTextureToTexture=function(T,F,Y=null,V=null,X=0,Se=0){let Ce,_e,Te,De,Ke,rt,Pe,st,Ut;const Mt=T.isCompressedTexture?T.mipmaps[Se]:T.image;if(Y!==null)Ce=Y.max.x-Y.min.x,_e=Y.max.y-Y.min.y,Te=Y.isBox3?Y.max.z-Y.min.z:1,De=Y.min.x,Ke=Y.min.y,rt=Y.isBox3?Y.min.z:0;else{const dt=Math.pow(2,-X);Ce=Math.floor(Mt.width*dt),_e=Math.floor(Mt.height*dt),T.isDataArrayTexture?Te=Mt.depth:T.isData3DTexture?Te=Math.floor(Mt.depth*dt):Te=1,De=0,Ke=0,rt=0}V!==null?(Pe=V.x,st=V.y,Ut=V.z):(Pe=0,st=0,Ut=0);const yt=he.convert(F.format),en=he.convert(F.type);let Ie;F.isData3DTexture?(We.setTexture3D(F,0),Ie=O.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(We.setTexture2DArray(F,0),Ie=O.TEXTURE_2D_ARRAY):(We.setTexture2D(F,0),Ie=O.TEXTURE_2D),ve.activeTexture(O.TEXTURE0),ve.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,F.flipY),ve.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),ve.pixelStorei(O.UNPACK_ALIGNMENT,F.unpackAlignment);const ln=ve.getParameter(O.UNPACK_ROW_LENGTH),mt=ve.getParameter(O.UNPACK_IMAGE_HEIGHT),Ni=ve.getParameter(O.UNPACK_SKIP_PIXELS),tn=ve.getParameter(O.UNPACK_SKIP_ROWS),ca=ve.getParameter(O.UNPACK_SKIP_IMAGES);ve.pixelStorei(O.UNPACK_ROW_LENGTH,Mt.width),ve.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Mt.height),ve.pixelStorei(O.UNPACK_SKIP_PIXELS,De),ve.pixelStorei(O.UNPACK_SKIP_ROWS,Ke),ve.pixelStorei(O.UNPACK_SKIP_IMAGES,rt);const _i=T.isDataArrayTexture||T.isData3DTexture,Fi=F.isDataArrayTexture||F.isData3DTexture;if(T.isDepthTexture){const dt=Ge.get(T),Kt=Ge.get(F),Ln=Ge.get(dt.__renderTarget),At=Ge.get(Kt.__renderTarget);ve.bindFramebuffer(O.READ_FRAMEBUFFER,Ln.__webglFramebuffer),ve.bindFramebuffer(O.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let Vt=0;Vt<Te;Vt++)_i&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ge.get(T).__webglTexture,X,rt+Vt),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ge.get(F).__webglTexture,Se,Ut+Vt)),O.blitFramebuffer(De,Ke,De+Ce,Ke+_e,Pe,st,Pe+Ce,st+_e,O.DEPTH_BUFFER_BIT,O.NEAREST);ve.bindFramebuffer(O.READ_FRAMEBUFFER,null),ve.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(X!==0||T.isRenderTargetTexture||Ge.has(T)){const dt=Ge.get(T),Kt=Ge.get(F);ve.bindFramebuffer(O.READ_FRAMEBUFFER,I),ve.bindFramebuffer(O.DRAW_FRAMEBUFFER,U);for(let Ln=0;Ln<Te;Ln++)_i?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,dt.__webglTexture,X,rt+Ln):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,dt.__webglTexture,X),Fi?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Kt.__webglTexture,Se,Ut+Ln):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Kt.__webglTexture,Se),X!==0?O.blitFramebuffer(De,Ke,De+Ce,Ke+_e,Pe,st,Pe+Ce,st+_e,O.COLOR_BUFFER_BIT,O.NEAREST):Fi?O.copyTexSubImage3D(Ie,Se,Pe,st,Ut+Ln,De,Ke,Ce,_e):O.copyTexSubImage2D(Ie,Se,Pe,st,De,Ke,Ce,_e);ve.bindFramebuffer(O.READ_FRAMEBUFFER,null),ve.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Fi?T.isDataTexture||T.isData3DTexture?O.texSubImage3D(Ie,Se,Pe,st,Ut,Ce,_e,Te,yt,en,Mt.data):F.isCompressedArrayTexture?O.compressedTexSubImage3D(Ie,Se,Pe,st,Ut,Ce,_e,Te,yt,Mt.data):O.texSubImage3D(Ie,Se,Pe,st,Ut,Ce,_e,Te,yt,en,Mt):T.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,Se,Pe,st,Ce,_e,yt,en,Mt.data):T.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,Se,Pe,st,Mt.width,Mt.height,yt,Mt.data):O.texSubImage2D(O.TEXTURE_2D,Se,Pe,st,Ce,_e,yt,en,Mt);ve.pixelStorei(O.UNPACK_ROW_LENGTH,ln),ve.pixelStorei(O.UNPACK_IMAGE_HEIGHT,mt),ve.pixelStorei(O.UNPACK_SKIP_PIXELS,Ni),ve.pixelStorei(O.UNPACK_SKIP_ROWS,tn),ve.pixelStorei(O.UNPACK_SKIP_IMAGES,ca),Se===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&O.generateMipmap(Ie),ve.unbindTexture()},this.initRenderTarget=function(T){Ge.get(T).__webglFramebuffer===void 0&&We.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?We.setTextureCube(T,0):T.isData3DTexture?We.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?We.setTexture2DArray(T,0):We.setTexture2D(T,0),ve.unbindTexture()},this.resetState=function(){k=0,z=0,K=null,ve.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=at._getDrawingBufferColorSpace(e),t.unpackColorSpace=at._getUnpackColorSpace()}}const Eg=32;function Ag(i,e,t){const n=[];for(const r of i){if(Math.hypot(e-r.x,t-r.y)>2.8)continue;const s=r.kind==="refuge"?r.name:r.kind==="fire"?"Campfire":"Tent";n.includes(s)||n.push(s)}return n}function Kr(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),r=new Set(Object.keys(i[0].morphAttributes)),s={},a={},o=i[0].morphTargetsRelative,l=new Tt;l.morphTargetsRelative=o;let c=0;for(let h=0;h<i.length;++h){const u=i[h];let d=0,f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;s[p]===void 0&&(s[p]=[]),s[p].push(u.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in u.morphAttributes){if(!r.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(u.morphAttributes[p]),f++}if(f!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(t){let h=0;const u=[];for(let d=0;d<i.length;++d){const f=i[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=i[d].attributes.position.count}l.setIndex(u)}for(const h in s){const u=Nc(s[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in a){const u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){const f=[];for(let x=0;x<a[h].length;++x)f.push(a[h][x][d]);const p=Nc(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function Nc(i){let e,t,n,r=-1,s=0;for(let c=0;c<i.length;++c){const h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=h.gpuType),r!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.count*t}const a=new e(s),o=new nn(a,t,n);let l=0;for(let c=0;c<i.length;++c){const h=i[c];if(h.isInterleavedBufferAttribute){const u=l/t;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<t;p++){const x=h.getComponent(d,p);o.setComponent(d+u,p,x)}}else a.set(h.array,l);l+=h.count*t}return r!==void 0&&(o.gpuType=r),o}const lr=1440*1e3,yn={id:"glade",name:"Whispering Glade",subtitle:"Lantern Rest by the brook",theme:"forest",width:30,height:22,description:"The inn stands south of the common fire. Follow the road west to the brook bridge, or take it east with the carts bound for Amber Reach.",refuge:{id:"glade-refuge",name:"Lantern Rest",x:11,y:15,radius:1.6},spawn:{x:10,y:13},shrine:{x:24,y:5},crystals:[{id:"moon",x:7,y:5},{id:"fern",x:24,y:15},{id:"brook",x:18,y:17}],enemies:[{id:"bramble",x:17,y:8},{id:"thistle",x:21,y:13},{id:"briar",x:13,y:5},{id:"sprig",x:26,y:10}],exits:[{id:"east-trail",name:"Trail to Amber Reach",x:28,y:13,to:"amberReach",arrival:{x:2,y:13}}]};function oo(i,e){const t=i>=3+Math.floor(e/7)&&i<=5+Math.floor(e/7);return t&&e>=11&&e<=13?"bridge":t?"water":e>=12&&e<=13&&i<23||i>=22&&i<=23&&e>4&&e<14?"path":"grass"}const Rg=[{id:"echo-west-bell",name:"Ring the west bell for the east ash steps",x:11,y:36,arrival:{x:16,y:30}},{id:"echo-east-bell",name:"Ring the east bell for the west ash steps",x:15,y:30,arrival:{x:10,y:36}}],lo=[[11.84,36.08],[12.7,35.86],[13.04,34.48],[13.11,32.65],[13.32,31.25],[13.57,30.14],[14.37,30.02]];lo.slice(1).map(([i,e],t)=>Math.hypot(i-lo[t][0],e-lo[t][1]));const Fc=[{id:"siltglass-desert",name:"Siltglass Desert",regionId:"mistHarbor",terrain:"desert",bounds:[44,0,68,22],description:"Camel bells carry across a bed of salt. Caravans water at the buried cistern before climbing toward Rimeback Pass.",ground:"grass",features:[["barrier",8,3,5,2],["water",6,7,3,2],["barrier",19,13,3,4],["water",10,18,3,1],["barrier",2,19,3,3],["barrier",22,2,3,2],["water",7,5,1,1]],roads:[[[45,12],[54,12],[54,8],[59,8],[59,5],[64,5]],[[47,17],[51,17],[51,12]]],trails:[[[54,12],[59,12],[59,8]],[[51,17],[59,17],[59,12]]]},{id:"rimeback-pass",name:"Rimeback Pass",regionId:"amberReach",terrain:"mountain",bounds:[30,0,54,22],description:"A mule track climbs through slate bowls to a broken watch. Warm ash blows uphill from a split in the rock.",ground:"barrier",features:[["grass",5,15,6,4],["grass",9,11,4,5],["grass",15,8,5,3],["grass",18,5,3,3],["grass",5,8,3,2],["water",11,15,2,1],["barrier",14,9,2,1]],roads:[[[31,15],[38,15],[38,11],[44,11],[44,7],[47,7],[47,6],[48,6]]],trails:[[[35,15],[35,9],[41,9],[41,7],[44,7]],[[38,15],[42,15],[42,11]]]},{id:"pale-sound",name:"The Pale Sound",regionId:"amberReach",terrain:"ocean",bounds:[0,23,24,43],description:"The packet waits at a reef harbor. A chain of lashed barges crosses black water to the eastern salt lighter.",ground:"water",features:[["grass",6,10,4,3],["grass",16,5,4,3],["grass",16,14,5,4],["water",5,12,.8,.8],["barrier",20,6,1.5,1.5]],roads:[[[3,33],[11,33],[11,29],[17,29],[17,28],[18,28]]],trails:[[[8,33],[8,36],[15,36],[15,29]]]},{id:"underworld",name:"The Underdark",regionId:"mistHarbor",terrain:"underworld",bounds:[0,24,24,44],description:"Stone steps descend into a flooded burial hall. A procession has worn the ash smooth between the rift and the buried gate.",ground:"barrier",features:[["grass",5,10,5,3],["grass",10,9,4,5],["grass",17,6,5,4],["grass",16,12,4,3],["water",13,11,2,7],["barrier",6,9,1,1]],roads:[[[2,34],[9,34],[9,31],[15,31],[15,29],[19,29],[19,28],[20,28]]],trails:[[[9,34],[17,34],[17,29],[15,29]]]},{id:"maddening",name:"The Maddening",regionId:"amberReach",terrain:"mythos",bounds:[30,24,54,44],description:"Rain rises through the broken square in Cthulhu’s realm. The white lantern throws a shadow toward each of the two gates.",ground:"barrier",features:[["grass",5,10,4,3],["grass",10,6,4,2],["grass",15,7,3,3],["grass",17,13,4,2],["grass",10,15,3,2],["grass",17,3,3,1]],roads:[[[32,34],[38,34],[38,30],[44,30],[44,37],[50,37]]],trails:[[[38,34],[38,39],[46,39],[46,37]],[[41,30],[41,27],[48,27],[48,33],[44,33]]]}];function co(i,e,t){return Fc.find(n=>{const[r,s,a,o]=n.bounds;return n.regionId===i&&e>=r&&e<=a&&t>=s&&t<=o})??null}function ho(i,e,t){return i!=="mistHarbor"&&i!=="amberReach"?!0:co(i,e.x,e.y)===co(i,t.x,t.y)}function Cg(i){const[e,t,n,r]=i.bounds,s=Array.from({length:r-t+1},(a,o)=>Array.from({length:n-e+1},(l,c)=>{if(!c||!o||c===n-e||o===r-t)return"barrier";let h=i.ground;for(const[u,d,f,p,x]of i.features)((c-d)/p)**2+((o-f)/x)**2<=1&&(h=u);return h}));for(const a of[...i.roads,...i.trails])for(let o=1;o<a.length;o++){const[l,c]=a[o-1],[h,u]=a[o];if(l!==h&&c!==u)throw new Error("Frontier roads must follow grid axes");for(let d=0;d<=Math.abs(h-l)+Math.abs(u-c);d++){const f=l+d*Math.sign(h-l)-e,p=c+d*Math.sign(u-c)-t,x=s[p][f];s[p][f]=x==="water"||x==="bridge"||i.terrain==="mythos"&&x==="barrier"?"bridge":"path"}}return s}const Pg=new Map(Fc.map(i=>[i.id,Cg(i)]));function Ig(i,e,t){var r;const n=co(i,e,t);return n?((r=Pg.get(n.id)[t-n.bounds[1]])==null?void 0:r[e-n.bounds[0]])??"barrier":"barrier"}const Jn="amberReach",$n="mistHarbor",Lg=[["caravan",[Jn,"salt-caravan","Take the salt caravan to Siltglass",25,7,24,7],[$n,"prairie-caravan","Ride the caravan to Amber Reach",45,12,46,12]],["trail",[$n,"rimeback-ascent","Climb the mule track to Rimeback Pass",64,5,63,5],[Jn,"salt-descent","Descend the mule track to Siltglass",31,15,32,15]],["ship",[$n,"sound-packet","Board the packet to the Pale Sound",15,19,15,18],[Jn,"harbor-packet","Sail the packet to Mist Harbor",3,33,4,33]],["ship",[Jn,"salt-lighter","Sail the lighter to the salt flats",18,28,17,28],[$n,"sound-lighter","Board the lighter to the Pale Sound",47,17,48,17]],["rift",[Jn,"ash-rift","Step through the ash rift to the Underdark",48,6,47,6],[$n,"rime-rift","Step through the ash rift to Rimeback Pass",2,34,3,34]],["rift",[$n,"buried-gate","Enter the buried gate to the Maddening",20,28,19,28],[Jn,"grave-gate","Return through the gate to the Underdark",32,34,33,34]],["rift",[Jn,"mirror-threshold","Cross the reflected threshold",12,8,12,7],[Jn,"dry-doorway","Walk through the dry doorway to the upland pool",44,30,44,31]],["rift",[$n,"white-rift","Pass the white lantern into the Maddening",36,12,35,12],[Jn,"bell-rift","Follow the bell back to Knellwater Marsh",50,37,49,37]]];function Uc(i){return(i===$n?Rg.map(t=>({...t,to:$n,crossing:"ferry",directions:"Ring the bronze bell at the river steps. Companions at this landing can board together before the skiff casts off."})):[]).concat(Lg.flatMap(([t,n,r])=>[[n,r],[r,n]].filter(([s])=>s[0]===i).map(([s,a])=>{const[,o,l,c,h]=s;return{id:o,name:l,x:c,y:h,to:a[0],arrival:{x:a[5],y:a[6]},crossing:t}})))}const Dg=1.6,Oc=Object.freeze([["lantern-rest","Lantern Rest","glade","glade"],["waystone","Waystone Shelter","amberReach","amberReach"],["mist-harbor","Mist Harbor","mistHarbor","mistHarbor"],["cistern-post","Siltglass Cistern","mistHarbor","siltglass-desert"],["rimeback-watch","Rimeback Guide Post","amberReach","rimeback-pass"],["packet-station","Sound Packet Station","amberReach","pale-sound"],["ash-stair","Ferryman’s Stair","mistHarbor","underworld"],["inverted-square","Inverted Square","amberReach","maddening"]].map(([i,e,t,n])=>Object.freeze({id:i,name:e,regionId:t,districtId:n})));function Js(i,e,t,n,r,s,a,o="lantern-rest",l="brook",c=t){const{regionId:h,districtId:u}=Oc.find(d=>d.id===o);return Object.freeze({id:i,name:e,kind:t,art:c,settlementId:o,regionId:h,districtId:u,wardId:l,lodging:t==="inn"||t==="lodge",door:Object.freeze(n),footprint:Object.freeze(r),description:s,fixtures:Object.freeze(a.map(([d,f,p])=>Object.freeze({id:d,name:f,text:p})))})}function Lt(i,e,t,n,r,s,a,o,l,c="lantern-rest",h="north",u=2.1){let f={left:r-.72,right:r+.72,top:s-u,bottom:s-.7};return h==="south"&&(f={left:r-.72,right:r+.72,top:s+.7,bottom:s+u}),h==="west"&&(f={left:r-u,right:r-.7,top:s-.72,bottom:s+.72}),Js(i,e,t,{x:r,y:s},f,a,[o,l],c,n,t==="inn"||t==="lodge"||t==="hall"?"inn":t==="archive"||t==="chapel"?"apothecary":"workshop")}const Zr=Object.freeze([Js("lantern-rest-inn","Lantern Rest Inn","inn",{x:11,y:15},{left:9.45,right:11.55,top:15.65,bottom:17.35},"Steam rises from wet cloaks on the pegs. A stair behind the tap leads up to the beds. The long table has a scorch mark where a bell rope once fell across it.",[["hearth","Common hearth","Beech logs burn on their ends in the deep grate. On the settle, one cushion is patched with the red cloth of an old ferry flag."],["ledger","Guest ledger","Drovers have drawn their wagon marks beside the room numbers. One guest signed with a thumbprint full of river silt. The entry is dated tomorrow."]]),Js("trestlewright-yard","Trestlewright’s Yard","workshop",{x:9,y:11},{left:7.8,right:9.58,top:8.65,bottom:10.3},"Bridge pins hang in sets above a shaving bench. An open shutter gives the carpenter a clear view of the crossing and every loaded cart that tests it.",[["bench","Shaving bench","The bridgewright cuts a notch in a sample pin after every spring flood. The newest pin bears two notches in one year."],["tally","Axle tally","Four strokes for sacks of rye from Amber Reach, one for lamp oil from Mist Harbor. On the return trip the empty carts carry bridge timber."]]),Js("the-stillroom","The Stillroom","apothecary",{x:15,y:12},{left:13.9,right:16.05,top:9.3,bottom:11.3},"Dewleaf dries on linen screens beneath the rafters. The brick stove smells of bruised mint. A blue bowl by the threshold catches the first water off muddy boots.",[["press","Herb press","The damp sheet holds two specimens of brook mint. Both were cut on the same bank. Only the one picked after the last bell has black roots."],["jars","Parcel shelf","The jars bound for the upland shelter have felt sleeves. Those for Mist Harbor have waxed lids, packed for salt spray."]]),Lt("market-weighhouse","Market Weighhouse","market","market",9,6,"Steelyards hang from ceiling hooks above a table rubbed pale by weighing stones.",["scales","Beam scales","The short arm carries the city stamp. The long arm is nicked at the weight of four freight crates."],["receipts","Rye receipts","A thin orange thread seals each receipt for flour bound to the bakers."]),Lt("market-bakehouse","Barley Lane Bakehouse","workshop","market",12,5,"A three-mouthed oven heats a shop that smells of rye straw and black crust.",["oven","Brick oven","The back pocket holds heat long after the fire burns out. The baker uses it for the night loaves."],["counter","Bread counter","A groove in the plank separates household bread from the carters’ orders."]),Lt("market-chandlery","Wick and Tallow","workshop","market",16,5,"Racks of paired rushlights drip into a copper tray. A blue jar holds wicks for the city lamps.",["vat","Dipping vat","The high-water mark on the vat tells Kit how much oil the last coastal boat brought."],["wick-board","Wick board","The gate, bridge and inn each have their own peg. Market lamps come after them."]),Lt("drovers-freight-yard","Drovers’ Freight Yard","hall","drovers",18,16,"Painted wagon marks line the freight floor. A pulley runs from the cart rest to the weigh beam.",["dispatch","Dispatch board","White pegs mark collection. Turn a peg to its tarred side when a cart leaves the gate."],["cart-rest","Cart rest","The iron hook takes a handcart by its axle. A parcel can go up the coastal steps; a cart must take the ferry."]),Lt("drovers-wheelwright","Felloe Wheelworks","workshop","drovers",22,16,"Half a wheel lies open on a trestle. Chalk spokes mark the radius of every cart in the yard.",["shoes","Iron shoes","Each iron hoop is fitted hot and quenched under the lean-to."],["axle","Split axle","The cracked wood holds a grain of clear glass from the Siltglass road."]),Lt("drovers-hall","Teamsters’ Hall","hall","drovers",26,16,"Harness grease glistens on the peg wall above a rough board of road notices.",["harness","Harness bench","A worn strap is kept on the bench so apprentices can feel where it will give."],["route","Route board","The green cord follows the freight road. Its two knots stand for the reed ferry and the coastal scow."]),Lt("old-wall-gatehouse","Ivy Gatehouse","hall","old-wall",18,9,"The guardroom smells of wet slate. Travellers’ names are written on reversible boards.",["keys","Wall keys","A ring of two gate keys hangs beside the spare lamp."],["roster","Watch roster","The night watch must account for anyone returning from the burial ground."]),Lt("old-wall-chapel","Chapel of the Last Bell","chapel","old-wall",20,6,"Beeswax runs over the worn threshold. The bell rope rests in a wooden bowl filled with grey dust.",["cradle","Bell cradle","Old wedges bear the same blue timber stamp as Hal’s bridge pins."],["vigil","Vigil book","Seven names have been written on a page dated to the following dawn."]),Lt("old-wall-record-hall","Hall of Records","archive","old-wall",25,9,"Linen bundles fill the wall niches. A copying desk stands in reach of the public grille.",["burials","Public burial ledger","A thumbprint has left river silt on a burial entry. The inn across the common keeps a similar mark."],["map","Boundary charter","The ink shows an older creek flowing under the city wall."]),Lt("waystone-shelter","Waystone Shelter","inn",null,21,5,"Rye sacks line the wall beside kept beds. The kitchen windows face downhill toward the reed ferry.",["hearth","Shelter hearth","Every traveller can warm a bowl beside the road cook’s black kettle."],["bunks","Drovers’ bunks","The beds are curtained against wind from the ridgetop."],"waystone"),Lt("waystone-granary","Waystone Granary","market",null,18,8,"A slatted floor keeps rye sacks dry. A carved tally beam counts what went to Lantern Rest.",["weigh","Rye scale","The scale is balanced with a local stone; the city accepts its stamp."],["bins","Raised bins","The lowest inscription records a spring when the ferry could not run for eleven days."],"waystone"),Lt("waystone-cart-shed","Reed Road Cart Shed","workshop",null,26,16,"Long loading poles rest against the shed. Wheels with wide rims are reserved for wet banks.",["poles","Loading poles","A matching pair of swamp-ash poles rolls a heavy cart onto the ramp."],["freight","Ferry board","Rye travels south to Knellwater; the ridge steps take foot traffic."],"waystone"),Lt("shorelight-inn","Shorelight Inn","inn",null,11,15,"Shuttered bunks look down on the quay. A ship’s lamp throws a moving pool across the common table.",["hearth","Shore hearth","The keeper dries salt-stiff cloaks on poles above the grate."],["berths","Shore bunks","One empty berth stays made up for the last tide pilot."],"mist-harbor","south"),Lt("shorelight-chandlery","Shorelight Chandlery","market",null,19,12,"Strained lamp oil stands in stoppered stone jars bearing the marks of three inland keepers.",["oil","Oil skimmer","Wide pans separate clean lamp oil from the harbour pressing."],["order","Wick order","Lantern Rest is marked first on the delivery slate."],"mist-harbor"),Lt("shorelight-net-loft","Harbor Net Loft","workshop",null,15,9,"Weighted floats hang above a patched sail. The mender can see the packet mast through a floor hatch.",["nets","Netting frame","The lower net came back heavy with smooth pennies."],["buoy","Widow’s buoy","A spare white buoy is kept for families watching the Pale Sound."],"mist-harbor"),Lt("cistern-caravanserai","Cistern Caravanserai","lodge",null,54,11,"A wind screen protects the cistern cap. Caravanners divide water by the notch on a brass pole.",["water","Water tally","Every caravan leaves a copper hook for the next thirsty traveller."],["loads","Salt freight stakes","One salt mark is etched through a wheel of clear glass."],"cistern-post","west"),Lt("rimeback-lodge","Rimeback Guide Lodge","lodge",null,38,14,"Rope loops dry above a stove fixed to the bedrock. The route board has a separate hook for the missing.",["ropes","Guide ropes","Count the knots when the snow erases the trail."],["book","Weather book","Three spring thaws are entered in the same hand on one day."],"rimeback-watch","west"),Lt("sound-packet-station","Pale Sound Packet Station","hall",null,6,33,"Barges ride on chains beneath a low landing house. The pilot’s chart is weighted with seashells.",["chain","Chain locker","The spare cable has been marked at every fathom in tarred cloth."],["arrivals","Arrivals board","A packet that left yesterday has written its own arrival."],"packet-station","north",1.45),Lt("ferrymans-stair","Ferryman’s Stair","chapel",null,9,33,"Steps descend to an iron ring in water that does not move. A brazier gives off neither light nor smoke.",["bowl","Fare bowl","Coins fall into ash. The bell printed on them has its clapper."],["stairs","Burial stair","Damp footprints lead up the steps without a matching pair going down."],"ash-stair","west"),Lt("inverted-watchhouse","Inverted Watchhouse","archive",null,39,34,"Rain rises between the rafters. The roster on the wall runs from the last watch back to the first.",["roster","Reversed roster","At dusk the watch returns oil to the lantern and takes away its flame."],["glass","Lantern glass","Its reflection has two shadows. One always points to the buried gate."],"inverted-square","south")]);function Rt(i,e,t,n,r,s,a,o=null){const{regionId:l,districtId:c}=Oc.find(h=>h.id===t);return Object.freeze({id:i,name:e,settlementId:t,regionId:l,districtId:c,wardId:o,kind:n,x:r,y:s,description:a})}const Ng=Object.freeze([Rt("brook-timber-landing","Brook timber landing","lantern-rest","timber",2,12,"Cross the brook bridge and turn to the log rollers on the west bank. Pick up Hall-marked bridge timber here."),Rt("hal-bench","Hal’s receiving bench","lantern-rest","bench",9,11,"Deliver timber at the threshold of the Trestlewright’s Yard.","brook"),Rt("charcoal-clearing","Charcoal clearing","lantern-rest","kiln",2,16,"Take the bank path south from the timber landing to the earth-covered charcoal clamp."),Rt("ivy-burial-ground","Ivy-wall burial ground","lantern-rest","graves",18,2,"Pass through Ivy Gate and follow the leaning headstones."),Rt("market-scales","City market scales","lantern-rest","market",9,6,"Follow the post road north of the common and turn left at the weighhouse.","market"),Rt("freight-yard","City freight crane","lantern-rest","depot",18,16,"Follow the cart street southeast from the common.","drovers"),Rt("waystone-stall","Waystone grain counter","waystone","market",18,8,"The granary beside the fields buys timber and sells rye."),Rt("rye-fields","Terraced rye fields","waystone","field",15,7,"Take the grass road north from the old trade road."),Rt("mill-yard","Upland mill yard","waystone","mill",12,7,"The road past the perch pool reaches the stone mill race."),Rt("ferry-ramp","Reed ferry loading ramp","waystone","depot",24,17,"Loaded carts use the southern ramp. The coastal steps carry foot traffic."),Rt("shorelight-stall","Shorelight oil counter","mist-harbor","market",19,12,"The counter above the freight slip trades lamps, timber and rye."),Rt("oil-works","Shorelight oil works","mist-harbor","oil",20,9,"Follow the alley behind the oil counter to the covered rendering pans."),Rt("net-sheds","Low-water net sheds","mist-harbor","nets",16,16,"The drying poles stand where the lower marsh walk meets the docks."),Rt("cistern-winch","Cistern winch","cistern-post","water",53,12,"The rope bucket hangs beside the salt caravan road."),Rt("guide-post","Switchback guide post","rimeback-watch","guide",39,15,"A survey pole marks the start of the steep mule track."),Rt("packet-mooring","Packet mooring","packet-station","depot",7,33,"The pilot ties the inshore packet to this double cleat."),Rt("ash-landing","Ash landing","ash-stair","depot",8,34,"The ferryman waits below the first flight of burial steps."),Rt("reversed-watch","Reverse watch post","inverted-square","watch",38,33,"The watch counts the hours backwards under two shadows.")]),Fg=Object.freeze([["brook",[[2,12],[8,12],[11,13],[11,15]]],["brook",[[8,12],[9,12],[9,11]]],["brook",[[11,13],[15,13],[15,12]]],["market",[[11,13],[11,7],[9,7],[9,6]]],["market",[[11,7],[12,7],[12,5]]],["market",[[12,7],[16,7],[16,5]]],["drovers",[[11,13],[17,13],[17,16],[26,16]]],["drovers",[[26,16],[25,16],[25,13],[28,13]]],["old-wall",[[18,13],[18,9],[19,9],[19,6],[20,6]]],["old-wall",[[19,6],[19,3],[18,3],[18,2]]],["old-wall",[[22,13],[22,9],[25,9]]]].map(([i,e])=>Object.freeze({regionId:"glade",wardId:i,line:e}))),kc=Object.freeze([Rt("brook-gate","Brook Gate","lantern-rest","gate",8,12,"The western gate opens onto the brook bridge.","brook"),Rt("east-gate","East Gate","lantern-rest","gate",26,13,"The east road leads to the prairie and the freight ferry.","drovers"),Rt("ivy-gate","Ivy Gate","lantern-rest","gate",18,3,"The northern wicket opens toward the old burial ground.","old-wall"),Rt("reed-gate","Reed Gate","lantern-rest","gate",12,18,"Cutters bring reed bundles through the southern wicket.","brook")]);function di(i,e,t,n,r,s){const a=kc.find(o=>o.id===s);return Object.freeze({id:i,kind:"wall",name:"Lantern Rest city wall",regionId:"glade",footprint:Object.freeze({left:e,right:t,top:n,bottom:r}),door:Object.freeze({x:a.x,y:a.y})})}const Bc=Object.freeze([di("west-north",7.36,7.64,2.35,10.5,"brook-gate"),di("west-south",7.36,7.64,14.5,18.65,"brook-gate"),di("east-north",26.36,26.64,2.35,11,"east-gate"),di("east-south",26.36,26.64,14.6,18.65,"east-gate"),di("north-west",7.36,16.65,2.35,2.65,"ivy-gate"),di("north-east",19.35,26.64,2.35,2.65,"ivy-gate"),di("south-west",7.36,10.4,18.35,18.65,"reed-gate"),di("south-east",14.6,26.64,18.35,18.65,"reed-gate")]),$s=new Map;for(const i of[...Zr,...Bc])$s.has(i.regionId)||$s.set(i.regionId,[]),$s.get(i.regionId).push(i);function zc(i){return $s.get(i)||[]}function fi(i){return Zr.find(e=>e.id===i)??null}function Ug(i,e){if(!Number.isFinite(e==null?void 0:e.x)||!Number.isFinite(e==null?void 0:e.y))return null;let t=null,n=Dg;for(const r of Zr){if(r.regionId!==i)continue;const s=Math.hypot(r.door.x-e.x,r.door.y-e.y);s<=n&&(t=r,n=s)}return t}function Og(i,e,t=0){return!Number.isFinite(e==null?void 0:e.x)||!Number.isFinite(e==null?void 0:e.y)?null:zc(i).find(({footprint:{left:n,right:r,top:s,bottom:a}})=>{const o=Math.max(n-e.x,e.x-r,0),l=Math.max(s-e.y,e.y-a,0);return o*o+l*l<=t*t})??null}const Gc="glade",Hc=Object.freeze({id:"knellwater-marsh",name:"Knellwater Marsh",regionId:"mistHarbor",minX:29}),kg=["~~~~~~~~~~~~~~~","~~~~~..~~~.~~~~","~~~~....~...~~~","~~~....~~....~~","~~~....~......~","~~~...~~......~","===:::.~......~","~~~..:.~......~","~~~..:..~....~~","~~...::::=::..~","~~~..:...~~:..~","~~~..:...~~:.~~","~~...:::.~~:..~","~~...:...~.:..~","~~~..:..~~.:..~","~~...:.~~..:..~","===::::==:::..~","~~~.....~.::..~","~~~~....~..:.~~","~~~~~..~~~...~~","~~~~~~~~~~~.~~~","~~~~~~~~~~~~~~~"],Bg={"~":"water",".":"grass",":":"path","=":"bridge"},uo=Object.freeze({glade:yn,amberReach:{id:"amberReach",name:"Amber Reach",subtitle:"Sunlit ridges and forgotten watchstones",theme:"highlands",width:55,height:45,description:"A long trade road crosses the gold-grass uplands. Take the coastal steps to Mist Harbor, or follow the cart ruts southeast to the Knellwater ferry.",refuge:{id:"amberReach-refuge",name:"Waystone Shelter",x:21,y:5,radius:1.6},spawn:{x:10,y:13},shrine:{x:23,y:5},crystals:[],enemies:[{id:"amberReach:ridge",x:17,y:8},{id:"amberReach:stone",x:21,y:13},{id:"amberReach:heather",x:13,y:5},{id:"amberReach:watch",x:26,y:10}],exits:[{id:"west-trail",name:"Trail to Whispering Glade",x:1,y:13,to:"glade",arrival:{x:27,y:13}},{id:"coastal-steps",name:"Steps to Mist Harbor",x:28,y:13,to:"mistHarbor",arrival:{x:2,y:13}},{id:"knellwater-ferry",name:"Ferry to Knellwater Marsh",x:24,y:18,to:"mistHarbor",arrival:{x:39,y:17}},...Uc("amberReach")]},mistHarbor:{id:"mistHarbor",name:"Mist Harbor",subtitle:"Salt gardens and tidal marsh",theme:"coast",width:69,height:45,description:"East of the salt gardens, two timber walks cross Knellwater Marsh. A ferry works the far bank when its bell can be heard.",refuge:{id:"mistHarbor-refuge",name:"Shorelight Inn",x:11,y:15,radius:1.6},spawn:{x:10,y:13},shrine:{x:24,y:5},crystals:[],enemies:[{id:"mistHarbor:reed",x:17,y:8},{id:"mistHarbor:salt",x:21,y:13},{id:"mistHarbor:tide",x:13,y:5},{id:"mistHarbor:kelp",x:26,y:10}],exits:[{id:"ridge-steps",name:"Steps to Amber Reach",x:1,y:13,to:"amberReach",arrival:{x:27,y:13}},{id:"amber-ferry",name:"Ferry to Amber Reach",x:40,y:18,to:"amberReach",arrival:{x:23,y:18}},{id:"harbor-freight-scow",name:"Ship freight to Knellwater quay",crossing:"ship",x:16,y:18,to:"mistHarbor",arrival:{x:39,y:16}},{id:"marsh-freight-scow",name:"Ship freight to Shorelight slip",crossing:"ship",x:39,y:15,to:"mistHarbor",arrival:{x:16,y:17}},...Uc("mistHarbor")]}}),zg=i=>uo[i]||uo[Gc],Vc={amberReach:30,mistHarbor:44};function Wc(i,e,t){var r;const n=Vc[i];return n&&(e>=n||t>=22)?Ig(i,e,t):i==="amberReach"?e===24&&t>=13&&t<=18||t===18&&e>=24&&e<=28?"path":t===9&&e>=4&&e<=10?"water":t>=12&&t<=13||e>=22&&e<=23&&t>4&&t<14?"path":"grass":i==="mistHarbor"?e>=Hc.minX?Bg[(r=kg[t])==null?void 0:r[e-Hc.minX]]??"water":t===6&&e>=23&&e<=28||t===16&&e>=15&&e<=28?"path":t>=17&&e>=7&&e<=25?e>=14&&e<=16?"bridge":"water":t>=12&&t<=13||e>=22&&e<=23&&t>4&&t<14?"path":"grass":oo(e,t)}function fo(i,e,t){const n=zg(i);if(!Number.isInteger(e)||!Number.isInteger(t)||e<1||t<1||e>=n.width-1||t>=n.height-1)return!1;const r=Vc[n.id];if(r&&e<r&&t<22&&(e===r-1||t===21))return!1;const s=Wc(n.id,e,t);return s!=="water"&&s!=="barrier"}function po(i,e,t){return fo(i,e,t)&&!Og(i,{x:e,y:t})}function Gg(i,e,t,n){return t}const Sn=.22,Hg=1e-7,Jr=1.8,Vg=[{x:5,y:8.9,width:4.95,depth:5.38},{x:5.5,y:15.5,width:3.8,depth:3.43},...[-1,1].map(i=>({x:5,y:12+i*2.74/Jr,width:6.7,depth:.39}))].map(({x:i,y:e,width:t,depth:n})=>({left:i-t/(2*Jr),right:i+t/(2*Jr),top:e-n/(2*Jr),bottom:e+n/(2*Jr)})),mo=new Map;function Xc(i){if(!mo.has(i)){const e=zc(i).map(t=>t.footprint);mo.set(i,i===Gc?[...Vg,...e]:e)}return mo.get(i)}function go(i){return Number.isFinite(i==null?void 0:i.x)&&Number.isFinite(i==null?void 0:i.y)}function qc(i,e,t){const n=Math.min(e.x,t.x)-Sn,r=Math.max(e.x,t.x)+Sn,s=Math.min(e.y,t.y)-Sn,a=Math.max(e.y,t.y)+Sn,o=[];for(let l=Math.round(s);l<=Math.round(a);l++)for(let c=Math.round(n);c<=Math.round(r);c++)fo(i,c,l)||o.push({left:c-.5,right:c+.5,top:l-.5,bottom:l+.5});for(const l of Xc(i))n<=l.right&&r>=l.left&&s<=l.bottom&&a>=l.top&&o.push(l);return o}function Yc(i,e){return!go(e)||!fo(i,Math.round(e.x),Math.round(e.y))?!1:qc(i,e,e).every(({left:t,right:n,top:r,bottom:s})=>{const a=Math.max(t-e.x,e.x-n,0),o=Math.max(r-e.y,e.y-s,0);return a*a+o*o>Sn*Sn})}function _o({x:i,y:e},t,n,r,s,a,o){if(!t&&(i<r||i>s)||!n&&(e<a||e>o))return 1/0;const l=Math.max(0,t?((t>0?r:s)-i)/t:-1/0,n?((n>0?a:o)-e)/n:-1/0),c=Math.min(1,t?((t>0?s:r)-i)/t:1/0,n?((n>0?o:a)-e)/n:1/0);return l<=c?l:1/0}function Qs(i,e,t,n,r){const s=i.x-n,a=i.y-r,o=s*e+a*t;if(o>=0)return 1/0;const l=e*e+t*t,c=o*o-l*(s*s+a*a-Sn*Sn);return c<0?1/0:(-o-Math.sqrt(c))/l}function Wg(i,e,t,n){if(!t&&!n)return e;const r={x:e.x+t,y:e.y+n};if(r.x===e.x&&r.y===e.y)return e;let s=1/0;for(const{left:o,right:l,top:c,bottom:h}of qc(i,e,r))s=Math.min(s,_o(e,t,n,o-Sn,l+Sn,c,h),_o(e,t,n,o,l,c-Sn,h+Sn),Qs(e,t,n,o,c),Qs(e,t,n,l,c),Qs(e,t,n,o,h),Qs(e,t,n,l,h));if(s>1)return r;const a=Math.max(0,s-Hg);return{x:e.x+t*a,y:e.y+n*a}}function Xg(i,e,t,n){if(Gg(i,e,t)!==t||!Yc(i,e)||!Yc(i,t))return!1;const r=Wg(i,e,t.x-e.x,t.y-e.y);return Math.hypot(r.x-t.x,r.y-t.y)<1e-9}function qg(i,e,t){return!go(e)||!go(t)||!ho(i,e,t)?!1:Xc(i).every(({left:n,right:r,top:s,bottom:a})=>_o(e,t.x-e.x,t.y-e.y,n,r,s,a)===1/0)}const cr="lantern-rest-inn",hr="trestlewright-yard",$r="the-stillroom",Xt="market-weighhouse",an="market-bakehouse",Qn="market-chandlery",Dt="drovers-freight-yard",qt="drovers-wheelwright",bt="drovers-hall",St="old-wall-gatehouse",hn="old-wall-chapel",Mn="old-wall-record-hall",Gn="waystone-shelter",js="waystone-granary",ur="waystone-cart-shed",pi="shorelight-inn",Qr="shorelight-chandlery",jr="shorelight-net-loft",dr="cistern-caravanserai",fr="rimeback-lodge",pr="sound-packet-station",mr="ferrymans-stair",es="inverted-watchhouse",ke=i=>({doorId:i}),wt=(i,e)=>({x:i,y:e}),xo=wt(2,12),Kc=wt(2,16),vo=wt(18,2),ea=wt(12,14);function $(i,e,t,n="work",r=null){const s=typeof i=="string"?fi(i):null,a=(s==null?void 0:s.door)??(i.doorId?fi(i.doorId).door:i);return Object.freeze({x:a.x,y:a.y,...s?{buildingId:s.id}:{},activity:e,line:t,posture:n,...r?{workProp:r}:{}})}const ot=(i,e,t)=>$(i,e,t,"rest"),lt=(i,e,t)=>$(i,e,t,"sit"),bn=(i,e,t)=>$(i,e,t,"watch");function ct(i,e,t,n,r,s,a,o,l){const c=fi(n);return Object.freeze({id:i,name:e,role:t,regionId:c.regionId,settlementId:c.settlementId,wardId:c.wardId,workplaceId:n,homeId:r,color:s,task:a,relationship:o,stops:Object.freeze(l)})}const Yg=Object.freeze([ct("brook-sawyer","Tamsin Fell","Sawyer",hr,hr,"#ba8b69","tools","Hal Tern taught Tamsin to mark bridge oak by its end grain.",[$(xo,"Rolling oak above the high-water mark","The river took the bottom course last winter. I stack above that scar now."),$(hr,"Stacking the landing’s timber at Hal’s bench","Two chalk bars for Hal. Leave the crooked end on; he cuts his own pins."),lt(cr,"Sharing broth with the bridge crew","Hal always brings the bowl with the chip."),$(hr,"Sawing bridge planks to Hal’s tally","Saw on the waste side of his blue line."),$(Kc,"Banking sawmill scraps for charcoal","The scraps burn slow if I keep the heap tight."),ot(hr,"Sleeping in the saw loft","Knock on the rail if the brook reaches the oak.")]),ct("brook-reed-cutter","Effie Wren","Reed cutter",$r,$r,"#91a273","basket","Effie brings Linn the roots that grow under the clean reeds.",[$(xo,"Cutting reeds while the stalks are wet","Leave a hand of green above the water. It grows back straighter."),$($r,"Sorting black-root mint from the reed bundle","Linn wants the roots with their mud on. I tie those apart."),lt(ea,"Unwrapping a heel of bread","A reed mat keeps the bread off the wet bench."),$(ke(Dt),"Lashing bundles for the pack shed","They fit the cart if the cut ends all point one way."),$($r,"Hanging mint beneath the drying screens","Mind the dark bunch. We picked that after the bell."),ot($r,"Sleeping behind the rush screens","The greenest mats smell sweet after dark.")]),ct("market-weighmaster","Bran Rusk","Weighmaster",Xt,Xt,"#a77e61","tools","His clerk Idra keeps a second copy of every disputed weight.",[$(Xt,"Balancing the empty grain pans","A level pan points straight at the notch in the sill."),$(ke(Xt),"Weighing sacks beside the street scale","One sack at a time. The brass weight goes on after the pan settles."),lt(an,"Collecting a crust and the flour receipt","A dusting in the sack is fair. A handful is not."),$(Dt,"Checking the carters’ stamped weights","That cart sank to its rims halfway here. We weigh it again."),$(Xt,"Sealing the day’s weight box","See the little split? Idra cut it so a fresh seal leaves a mark."),ot(Xt,"Sleeping above the brass weight chest","The key stays on its string.")]),ct("market-clerk","Idra Venn","Market clerk",Xt,Xt,"#ba9a77","basket","Idra copies weighmaster Bran’s freight entries for Mair in the record hall.",[$(Mn,"Fetching yesterday’s freight sheet","A number rubbed thin leaves a pale burr underneath."),$(Xt,"Copying the weight of each arriving sack","Keep both slips. One is yours and one comes back with the cart."),lt(ke(an),"Folding the lunch tally into a pocket","If I put it by the fire the wax runs."),$(ke(Dt),"Taking delivery signatures from carters","Leave room for the wheel mark below your name."),$(Mn,"Filing the matching copy of the freight tally","Mair keeps the original tied in blue. Mine is gray."),ot(Xt,"Asleep behind the clerk’s screen","The slate by the latch holds the last public tally.")]),ct("market-baker","Una Beck","Baker",an,an,"#c49b76","basket","Rafe grinds Una’s flour; she saves his first warm loaf.",[$(Xt,"Collecting a weighed sack of rye flour","Give me the sack with the purple thread. Rafe milled it last."),$(an,"Scoring the rye loaves before baking","A long cut opens like a door; six short ones keep the crust on."),lt(ke(an),"Setting warm rye loaves on the street counter","The end piece is still hot enough to sting."),$(ke(Xt),"Returning the empty flour sack","Touch the seam. A dry sack goes back lighter than Bran expects."),$(an,"Feeding tomorrow’s sour starter","A spoon of yesterday lives in every new batch."),ot(an,"Sleeping on the warm oven bench","Lift the starter clear of the fire if it rises past the rim.")]),ct("market-miller","Rafe Beck","Miller",an,an,"#b0a083","tools","Una is his sister; they argue about how fine to grind the last sack.",[$(ke(Dt),"Checking the rye seals on the first cart","The Waystone stamp is a stone with a nick in its corner."),$(an,"Dressing the little millstone at the bakehouse","A blunt face warms the grain until it tastes old."),lt(ea,"Breaking his sister’s first loaf in half","Listen to the crust. She has the oven right today."),$(Xt,"Weighing flour and bran separately","The chickens get the coarse meal. We still weigh it."),$(an,"Sweeping the mill hopper clean","Two kernels left overnight will bring a whole family of mice."),ot(an,"Sleeping in the hopper loft","The mill runs again when Bran opens the scales.")]),ct("market-chandler","Oren Tallow","Chandler",Qn,Qn,"#bd9758","lantern","Oren cuts a longer wick for Kit’s windward gate lamp.",[$(Qn,"Rendering fat in the small copper pan","The clear skim goes in lamps. The last greasy ladle goes in soap."),$(ke(Qn),"Setting wrapped wicks on the counter","Count the twists. Three for the gate, two for a room."),lt(cr,"Eating under Kit’s spare lantern hook","The hook swings when the brook cart crosses."),$(Qn,"Measuring oil for the evening lamp round","Kit leaves the empty gate tin on that nail."),$(ke(St),"Checking a newly filled storm lamp","A wavering flame means the breather hole is wet."),ot(Qn,"Resting above the tallow pans","The lamp order book is by the shutter.")]),ct("market-porter","Fen Toll","Market porter",Xt,bt,"#8b9a82","basket","Fen brings Sela’s loads to Bran and brings her back the brass seal.",[$(Dt,"Laying out slings for the first market load","The wide sling is for rye. A narrow one cuts the sack."),$(ke(Xt),"Lifting sacks onto the balance","Give me the near corner when the pan is still."),lt(ke(an),"Taking a heel from the cooling rack","Crumbs weigh nothing till they get down your collar."),$(Qn,"Stacking oil tins upright by the wicket","The solder seam goes away from the door latch."),$(bt,"Handing the last brass seal to the dispatcher","Sela keeps a tally of these; do not pocket one."),ot(bt,"Asleep on the carriers’ long bench","The foot of the bench is for muddy boots.")]),ct("market-sweeper","Willa Quill","Street sweeper",Xt,bt,"#98a075","tools","Willa tells archivist Mair which scraps blew out of the weighhouse.",[$(ke(an),"Sweeping the bread queue clear","Mind the flour. It turns to paste if you wet it first."),$(ke(Xt),"Separating paper scraps from the straw","A dated corner is worth keeping. Mair can place it."),lt(ea,"Watching sparrows take the flour dust","One of them has a white foot from standing in the sack."),$(ke(Mn),"Returning a damp slip to the record hall","The ink held. The thumb mark did too."),$(ke(Qn),"Sweeping wax off the gutter grating","If the wax cools in the drain the rain has nowhere to go."),ot(bt,"Sleeping in the broom alcove","Set the broom bristles up if you borrow it.")]),ct("drovers-dispatcher","Sela Marr","Dispatcher",Dt,bt,"#ba8064","basket","Sela leaves a freight key with night porter Odo before she turns in.",[$(Dt,"Chalking the first dispatches on the board","One crate can go by the steps. Put a loaded cart on the ferry road."),$(ke(Dt),"Matching waiting carts to freight orders","Start at the timber landing if your purse is empty. The load belongs to Hal."),lt(bt,"Eating with the outgoing drivers","I can tell you who left by the hooks with no reins on them."),$(ke(qt),"Rescheduling the cart with a split wheel","A missed boat costs less than a lost axle."),$(Dt,"Handing the late cargo tally to Odo","He takes the board until I come down in the morning."),ot(bt,"Sleeping above the teamsters’ hearth","The night porter has my duplicate key.")]),ct("drovers-wheelwright","Ivo Spoke","Wheelwright",qt,qt,"#aa9371","tools","Ivo fits his sister Anja’s cart before all the other wagons.",[$(ke(qt),"Wetting a new ash rim","Listen when the fibers settle. A dry bend cracks like a twig."),$(qt,"Paring spokes to the axle pattern","A little light in this joint means a lot of play on the road."),lt(bt,"Counting wheel tracks from the hall step","Three wagons, but one is leaning left. It will call here tomorrow."),$(ke(Dt),"Testing a loaded handcart for a loose hub","Rock it toward the blue mark. You can feel the pin give."),$(qt,"Marking the cart ready in blue chalk","The driver wipes this mark off at the far gate."),ot(qt,"Sleeping beside a rack of dry rims","The round bars make steady bedposts.")]),ct("drovers-ostler","Garr Clee","Ostler",bt,bt,"#859469","basket","Garr minds Anja’s mule and shares the late round with Odo.",[$(bt,"Watering the teams before the harness goes on","Let them drink before you ask them to stand."),$(ke(Dt),"Leading a patient mule to its traces","Give her your shoulder and she will walk straight."),lt(ke(bt),"Warming an apple in his pocket","Half now, half when the traces are off."),$(ke(qt),"Walking a tired team clear of the cart","Mend the wheel with the mule clear of the sparks."),$(bt,"Forking fresh straw into the standing stalls","Odo heard one team stamping at the bell last night."),ot(bt,"Dozing in the stall loft","Leave a light in the passage if a wet team comes in.")]),ct("drovers-harness-maker","Perrin Ash","Harness maker",qt,qt,"#a9826e","tools","Perrin and Garr test every new collar on the same patient mule.",[$(qt,"Cutting hide to the carters’ shoulder marks","A strap stretches along the grain. Cut across and it parts."),$(ke(Dt),"Trying a stitched strap against a loaded shaft","You should get two fingers under it without pinching them."),lt(bt,"Binding a cracked mug handle with offcuts","This leather will outlast the cup."),$(qt,"Punching a row of brass-bound holes","The last hole is for the ferry climb."),$(ke(bt),"Hanging the repaired harness on Garr’s peg","Feel along the stitches in the dark. The new thread is rough."),ot(qt,"Sleeping beside the cutting table","Coil the leather; do not fold it.")]),ct("drovers-carter","Anja Spoke","Freight carter",Dt,bt,"#a59574","tools","Anja trusts her brother Ivo to spot a split rim before the wagon leaves.",[$(ke(qt),"Asking Ivo to sound a cart rim","My brother hears a split five miles before I feel it."),$(xo,"Loading timber beside the brook","Heavy end toward the axle. A cart will carry what a shoulder cannot."),lt(cr,"Settling her lunch on the carters’ board","One mark beside the axle sign. I will settle after the ferry."),$(ke(Dt),"Turning the loaded wagon toward Amber Reach","Carts take the ferry. Save those coastal steps for your own two feet."),$(Dt,"Closing out her wagon slip","Match the shaft number and the weight before you sign."),ot(bt,"Sleeping under a patched wagon cover","If it rains inside, wake the wheelwright.")]),ct("drovers-farrier","Sol Bream","Farrier",qt,bt,"#a78b81","tools","Sol swaps crooked nails for the best of Tamsin’s charcoal.",[$(Kc,"Choosing dry charcoal from yesterday’s clamp","The light pieces give the quickest heat."),$(ke(qt),"Shaping an iron shoe beside the yard anvil","Watch the color at the toe; that is the part that cools first."),lt(bt,"Cooling the tongs in a horse bucket","Keep your soup bowl away from my quench."),$(ke(Dt),"Rasping a road shoe smooth","A proud nail on a cobble tells every dog you are coming."),$(qt,"Banking the forge for the night","Ash over the heart will hold a coal till dawn."),ot(bt,"Sleeping with his boots under the settle","The first hammer wakes me.")]),ct("drovers-night-porter","Odo Marr","Night porter",Dt,bt,"#8ba1a2","lantern","Odo takes the freight board from his sister Sela each evening.",[$(ke(Dt),"Signing the night loads over to Sela","Both chalk lines are mine. The third was there when I came on."),ot(bt,"Sleeping behind the day shutter","Wake me if my sister sends the brass token."),lt(cr,"Eating the carter’s stew after the noon bell","Late breakfast for a man who counts at midnight."),$(ke(St),"Learning the watch tally for the night","I need the two axle marks before the gate shuts."),$(Dt,"Opening the night freight wicket","Rye to the left, lamp oil against the back wall."),bn(ke(Dt),"Receiving late wagons by lantern","Still taking loads. Sela gets a copy when the sun is up.")]),ct("old-wall-captain","Ada Vey","Gate captain",St,St,"#8994a7","tools","Ada keeps Corin’s day book and Ersa’s night book tied on the same ring.",[$(St,"Comparing the two watch books","A cart cannot pass twice without a return stroke. Look here."),$(ke(St),"Setting the day watch at the gate","Leave the middle open. A stretcher needs just as much road as a cart."),lt(bt,"Checking the carriers’ tally over soup","The high gate saw three teams. Which one stayed here?"),$(ke(hn),"Hearing the bell keeper’s account","I write the time he heard it. I do not guess who rang."),$(St,"Passing the wicket keys to Ersa","One for the wicket, one for the lamp, and no key for the road."),ot(St,"Sleeping above the inner wicket","The watch can reach me by knocking on that beam.")]),ct("old-wall-day-watch","Corin Bale","Day watchkeeper",St,St,"#8f9b9b","tools","Corin leaves the chalk where Ersa can find it without lighting a lamp.",[bn(ke(St),"Raising the day shutter","See the ruts? The big one is last night’s wet wheel."),bn(ke(St),"Checking the lead wagon seals","Show me the mark. I have no need to untie an honest load."),lt(St,"Eating from a tin beside the tally board","Ersa marked a wheel with one spoke missing. Look if you pass it."),$(ke(Mn),"Delivering the gate roll to the archive","By the ink line, two men came back without their cart."),$(St,"Hanging the day key in the watch box","Hear the hook catch. If you miss it the key slides under the shelf."),ot(St,"Sleeping in the upper guardroom","Ersa has the outer stair tonight.")]),ct("old-wall-night-watch","Ersa Lye","Night watchkeeper",St,St,"#797f9c","lantern","Ersa keeps Corin’s day lens wrapped in wool through her night shift.",[$(St,"Leaving a slate of night marks for Corin","That pale scratch is from a wheel rim, not my chalk."),ot(St,"Sleeping beside the shuttered arrow slit","I have seen enough daylight from this side of the shutter."),lt(cr,"Taking her first hot meal after the watch","Edda leaves the heel under a cloth for me."),$(ke(Qn),"Collecting a hooded gate lamp","A hood keeps my eyes on the road instead of the flame."),bn(ke(St),"Taking the outer watch beneath the wall","If the lamps go out, walk toward the inn and the gate."),bn(ke(St),"Counting wheels by sound at the night gate","More footfalls than wheels tonight.")]),ct("old-wall-bell-keeper","Oswin Vale","Bell keeper",hn,hn,"#a6a292","lantern","Oswin sends his bell rubbings to Mara at the marsh sounding post.",[$(hn,"Checking the winding on the chapel rope","The hemp leans clockwise. A return twist is a hand mark."),$(ke(hn),"Marking each bell stroke on slate","Mara could hear this one from the water when the wind was east."),lt(ea,"Sharing bread with the gate watch","The chapel bell has a bright lip. The marsh one used to hum."),$(Mn,"Filing the marks of a bell he did not ring","The mark is there. I would sooner show you than explain it."),bn(ke(hn),"Keeping a candle at the chapel step","Cup the flame when the cold comes off the stone."),ot(hn,"Sleeping in the rope loft","If it rings, count the strokes before you wake me.")]),ct("old-wall-archivist","Mair Rill","Archivist",Mn,Mn,"#a89a88","basket","Mair matches Idra Venn’s freight copies against the chapel’s burial register.",[$(Mn,"Unwrapping the burial register","Dry fingers, please. The early sheets were made of rushes."),$(ke(Mn),"Laying the public ledger on its sloping board","You can read this copy after my shutter closes. Keep the stone on its corner."),lt(cr,"Taking a rubbing of a thumbprint between bites","The inn book has room for a date and a name. This one gave us only the date."),$(Mn,"Comparing a future date with the burial roll","Here is the leaf. Count yesterday’s strokes for yourself."),$(hn,"Checking the date of the chapel vigil","Oswin remembers the rain. The paper remembers the hour."),ot(Mn,"Sleeping above the locked stacks","The copy is outside. The original stays dry here.")]),ct("old-wall-gravedigger","Hett Lorn","Gravedigger",hn,hn,"#8d826d","tools","Hett brings loose names from the ivy ground to Mair to be read aloud.",[$(vo,"Measuring the sunken beds at the ivy wall","Stand on the plank. The earth under those leaves is hollow."),$(vo,"Clearing roots from the old burial stones","Leave the ivy on the names till I can rub them."),lt(ke(hn),"Eating with her spade across her knees","The ground is wet enough for iron to rust in half a day."),$(Mn,"Reading a loosened grave plate to Mair","There was fresh clay in the stamped letters. That is what troubles me."),$(ke(hn),"Cleaning burial tools by the last daylight","I count them going out and coming in."),ot(hn,"Resting in the sexton’s cot","Put the muddy boots on the lower rung.")]),ct("old-wall-mason","Bex Flint","Wall mason",St,St,"#a18c78","tools","Bex shares Hal’s rule for marking cracks in bridge and wall stone.",[$(ke(St),"Chalking cracks above the inner arch","If the two chalk marks part, leave the arch to me."),$(ke(hn),"Measuring a loose bell cradle","That wedge is oak. Somebody replaced the old one after the rain."),lt(hr,"Borrowing Hal’s straightedge over lunch","A bridge and an arch both confess to a good straightedge."),$(vo,"Pinning a split lintel at the burial ground","I mend the stone. Hett reads what is underneath."),$(St,"Recording the day’s mortar batches","Rainwater in the third bucket; see the darker join."),ot(St,"Sleeping in the mason’s bunk over the arch","I like to hear when a heavy cart comes through.")]),ct("reach-campkeeper","Tilda Reed","Waystone road cook",Gn,Gn,"#ca9d61","lantern","Tilda keeps a bowl by the fire for water carrier Olan on his last round.",[$(Gn,"Lighting the cookfire below the shelter","Count the carts coming down the grain road and you will know how much broth to draw."),$(ke(js),"Trading a hot breakfast for fresh rye","That millstone sets the pace of my whole morning."),lt(Gn,"Serving the drivers their noon porridge","Set wet cloaks by the door before you take a bowl."),$(ke(ur),"Taking a pot to the ferry haulers","The loaded wagons go southeast. The steps are for the folk carrying parcels."),$(Gn,"Covering a bowl for the water carrier","Olan takes the last bowl. I set a lid on it before he leaves the pool."),ot(Gn,"Resting on the settle beside the banked fire","Fresh water stands in the blue crock.")]),ct("reach-stonekeeper","Dena Grey","Stonekeeper",ur,ur,"#9daab0","tools","Dena checks Tilda’s cart markers after every hard frost.",[$(wt(4,13),"Brushing frost from the western waystone","The old cut faces the glade. The fresh one marks the ferry."),$(ke(ur),"Testing the chocks for the ferry ramp","Turn the flat edge to the wheel when you wait."),lt(Gn,"Sharing a bowl beside the shelter door","I can hear a wagon on these stones before I see it."),$(wt(24,18),"Resetting the ferry road marker","Wheels here, boot soles up the stair. The stone remembers both."),$(ur,"Recording settled stones in the cart book","The next driver gets the warning in writing."),ot(ur,"Sleeping over the cart blocks","Prop the shaft before you leave it.")]),ct("reach-water-carrier","Olan Moss","Water carrier",js,Gn,"#80a8b4","basket","Olan repays Tilda’s late suppers with the first fresh water from the upland pool.",[$(wt(10,8),"Filling the grain-house water baskets","Upstream water for flour. The lower pool is for wheels."),$(js,"Dampening the grain chute against dust","A cloth over the chute keeps the meal in the sack."),lt(Gn,"Eating with the two empty baskets at his feet","Set the basket down square or the handle takes a twist."),$(wt(12,8),"Drawing water at the upland pool","Follow the perch ripples away from the path."),$(ke(js),"Delivering the last clean water to the mill","Tell Tilda I took the little gate back."),ot(Gn,"Sleeping on the bench under the water rack","The baskets dry upside down.")]),ct("harbor-lamplighter","Ilen Marr","Harbor lamplighter",Qr,pi,"#d4b679","lantern","Ilen writes tide marks on the oil slips she sends upriver to Kit Fen.",[$(wt(12,14),"Wiping salt from the shoreward lamp","Yesterday’s spray stopped level with the bottom hook."),ot(pi,"Sleeping in the back loft after the night round","The lamp key hangs beside the inn ledger."),lt(pi,"Breaking bread above the landing","One blue nail for every wick the packet needs."),$(Qr,"Decanting the evening cans of lamp oil","The cleanest tin goes to Kit at Lantern Rest.","work","decant-oil"),$(wt(15,16),"Lighting the quay from shore to water","Hold your hand behind the glass. Now you can see the wick.","work","light-quay"),bn(ke(pi),"Tending the guide lamp above the docks","You can always see this light from the lower planks.")]),ct("harbor-net-mender","Tav Knot","Net mender",jr,jr,"#8aabbc","tools","Tav kept a strand of Mara’s sounding line to mend the packet’s lead rope.",[$(jr,"Sorting floats and sounding cord","I put the widow’s float in the top bin where the mice cannot reach."),$(wt(14,16),"Stretching the packet net above the tide","The torn diamonds tell you which way the current ran."),lt(ke(pi),"Eating on the dry side of the quay","Take the bench nearest the wall. The tide is due."),$(wt(16,16),"Checking the packet’s lead rope","Two strands worn through at a knot. Mara sees it the same way."),$(jr,"Hanging the spliced sounding cord to dry","Never coil a wet splice tight."),ot(jr,"Sleeping above the net beams","The chandler has my spare mooring line.")]),ct("harbor-gardener","Senn Brine","Salt gardener",Qr,pi,"#9cae88","basket","Senn trades salve herbs with Linn Alder in jars waxed for the coast.",[$(wt(23,6),"Picking pale roots in the sheltered salt garden","The leaves behind that low stone stay sweet."),$(Qr,"Sealing herb jars for the inland freight","Linn sends the jars back with the same wax still on them."),lt(pi,"Trading a salt herb for broth","A single leaf is enough for a whole pot."),$(wt(22,7),"Clearing the upper timber walk by the garden","Stand on the board and you can see where the tide cut a second channel."),$(Qr,"Packing salve beside the lamp tins","The little pots ride upright against the big tins."),ot(pi,"Resting in the garden loft of Shorelight Inn","The blocks by the western door shelter the first shoots.")]),ct("siltglass-cistern-keeper","Neri Silt","Cistern keeper",dr,dr,"#c59766","basket","Neri saves chipped salt weights for Rimeback guide Fara.",[$(dr,"Drawing the first bucket below the salt crust","Clear water leaves no ring on this old brass cup."),$(wt(54,8),"Reading the salt line on the caravan road","Your wheels will cut through here. Keep to the rut with the broken shell."),lt(dr,"Sharing a shaded bench with the drovers","Let the mule drink once and wait before you offer the second bucket."),$(wt(59,12),"Marking the road cut beside the glass axle","A wheel went into the sand there. It came out glass."),bn(ke(dr),"Showing a lantern to the last salt cart","Look toward the light and the eastern spur lies on your right."),ot(dr,"Sleeping beside the covered water jars","Do not leave the lid in the wind.")]),ct("rimeback-guide","Fara Bale","Pass guide",fr,fr,"#aa9e82","tools","Fara knots a new guide rope whenever Neri sends up a chipped salt weight.",[$(fr,"Drying the pass ropes by the lodge stove","Ice breaks a wet rope inside the twist."),$(wt(38,11),"Checking each knot on the cairn rope","Count the three short knots before you leave the safe track."),lt(fr,"Sharing barley broth at the stove","I tell travelers about the warm ash before I tell them about the cold."),$(wt(44,7),"Recording a thaw below the ash rift","This side of the stake melts even when the snow blows east."),bn(ke(fr),"Hanging a guide lamp above the switchback","The lower light marks the lodge. Never follow a light under your feet."),ot(fr,"Sleeping in the rope loft","The door bar lifts if you push up at the nail.")]),ct("sound-packet-pilot","Len Buoy","Packet pilot",pr,pr,"#83a2ad","lantern","Len and Tav marked the same widow’s buoy before the last packet crossing.",[$(pr,"Counting the morning packet seals","The salt lighter carries six of those little marks."),$(wt(11,33),"Taking soundings from the lashed barges","Mud feels soft through the chain. Stone feels like a bell."),lt(pr,"Eating beside the packet window","A blue float for the way out, a white one to find us again."),$(wt(15,36),"Checking the line to the widow’s buoy","That lantern belongs to a woman who never missed a return boat."),bn(ke(pr),"Guiding the late packet into the reef berth","Let the bow settle before you reach for the rope."),ot(pr,"Resting under a coil of dry canvas","Tap the chain against the rail if the tide turns early.")]),ct("underworld-ferryman","Orrel Fare","Ferryman of the ash stair",mr,mr,"#9d8876","lantern","Orrel remembers the keeper at the inverted gate by her left-hand lantern.",[$(mr,"Counting the fares on the ash sill","The penny has no face on it. Hold the bell mark toward the stair."),$(wt(9,31),"Measuring the flooded step with his oar","The last living foot made no print in this ash."),lt(mr,"Sitting with a cold cup above the waterline","I used to know when to pour the second cup."),$(wt(17,34),"Rubbing soot off an unlit brazier","That hollow holds a whole bell mark. Compare it with your penny."),bn(ke(mr),"Holding the lamp for the uphill procession","Listen before you step. More always come up than go down."),ot(mr,"Dozing on the ferryman’s dry step","The boat knows the stair. Knock on the third stone.")]),ct("maddening-reverse-watch","Ena Mire","Keeper of the inverted watch",es,es,"#b4a6c0","lantern","Ena leaves a backward bell stroke for Orrel beyond the buried gate.",[ot(es,"Going to bed as the dawn watch arrives","Good night. Your footprints are already on the way out."),bn(wt(38,34),"Dousing a lamp that has yet to be lit","The shadow on the left remembers the road. The other one remembers you."),$(es,"Washing the bowl before the meal","I take the crumbs out first. They return when I lift the cloth."),lt(wt(44,37),"Setting yesterday’s supper beside the rising well","Wait until the rain reaches the roof before you drink."),$(wt(41,30),"Unwinding the cord on the morning bell","At this hour the sound goes back into the bronze."),$(es,"Waking for a dawn that already passed","Good morning. Put the lamp in my left hand this time.")])]),Kg=2.5,Zg=1300,ta=Object.freeze([{id:"dawn",name:"Dawn",hour:0},{id:"day",name:"Daylight",hour:4},{id:"meal",name:"Midday",hour:11},{id:"afternoon",name:"Afternoon",hour:13},{id:"evening",name:"Evening",hour:18},{id:"night",name:"Night watch",hour:21}]),Yt=(i,e,t,n,r)=>({x:i,y:e,activity:t,posture:n,line:r}),Jg={"glade-campkeeper":["lantern-rest-inn","lantern-rest-inn","Edda trusts Noll Pike with the keys to the tap while she sleeps."],"glade-bridgekeeper":["trestlewright-yard","trestlewright-yard","Hal taught Tamsin Fell to match green oak to a bridge pin."],"glade-herb-tender":["the-stillroom","the-stillroom","Linn sorts the black-root mint Effie brings her and trades waxed jars with Senn at the coast."],"glade-carter":["drovers-freight-yard","lantern-rest-inn","Noll keeps Edda’s late tap and brings Anja the next morning’s wagon tally."],"glade-lamplighter":["market-chandlery","lantern-rest-inn","Kit collects Oren’s long gate wicks and sends the empty oil cans to Ilen in Mist Harbor."],"knellwater-sounding-keeper":["knellwater-bell","knellwater-dry-bank","Mara keeps the widow’s fares and trades sounding marks with the chapel keeper Oswin."]};function gr(i,e,t,n,r,s,a){const[o,l,c]=Jg[i];return Object.freeze({id:i,regionId:e,name:t,role:n,color:r,task:s,workplaceId:o,homeId:l,relationship:c,settlementId:e==="glade"?"lantern-rest":"mist-harbor",wardId:e==="glade"?"brook":"knellwater-marsh",stops:Object.freeze(a.map(Object.freeze))})}const mn=fi("lantern-rest-inn"),yo=fi("trestlewright-yard"),So=fi("the-stillroom");function Nt(i,e,t,n){return{...Yt(i.door.x,i.door.y,e,t,n),buildingId:i.id}}const Mo=Object.freeze([gr("glade-campkeeper","glade","Edda Wick","Innkeeper","#bd955f","lantern",[Nt(mn,"Raking last night’s coals into the bread oven","work","Hear that little crack? The crust is ready. Take the heel while it is hot."),Nt(mn,"Changing the sheets in the loft","work","A dry blanket on the foot of each bed. The carters sleep with their boots under it."),Nt(mn,"Ladling barley broth at the long table","work","Hal gets the chipped bowl. Been his for seventeen years. He would send a whole one back."),Yt(12,14,"Splitting kindling at the common fire","work","Peel a curl off the split face. The outside of the log has been drinking rain."),Nt(mn,"Drawing the first jug of small beer","work","Pull a bench up. Noll brought a story back from the ridge, and I mean to hear the end this time."),Nt(mn,"Sleeping in the loft above the tap","rest","The door is on the latch. Noll has the keys tonight.")]),gr("glade-bridgekeeper","glade","Hal Tern","Bridgewright","#82a6a1","tools",[Yt(8,12,"Checking the stone sill with a loaded barrow","work","Feel how the wheel knocks on that first sill? The spring water has lifted it. I mark the high corners in chalk."),Nt(yo,"Shaving pins for the ferry landing","work","Oak pins go in green. They swell in the rain and hold their own."),Yt(10,14,"Taking bread out to the bridge crew","sit","Edda wraps the loaf in yesterday’s flour sack. Goes home with wood shavings every time."),Nt(yo,"Marking a load of timber for the eastern road","work","Those blue ends are for the ferry landing. The bare ends stay here."),Nt(mn,"Playing a hand of cards beside the hearth","sit","Kit says you can hear the harbor bell from the ridge. My turn to call the bluff."),Nt(yo,"Sleeping in the cot behind the tool chest","rest","Leave the bridge key on its peg. I can find it in the dark.")]),gr("glade-herb-tender","glade","Linn Alder","Herbalist","#92aa72","basket",[Yt(9,18,"Cutting brook mint before the dew lifts","work","Here, smell those two leaves. One comes up sweet and the other smells of iron. Same bank, six inches apart."),Nt(So,"Sorting dewleaf onto the drying screens","work","Turn them by their stems. If you bruise the leaf it darkens before I can see what grew on it."),Yt(13,14,"Trading a jar of honey for a bowl of broth","sit","Our bees worked the bridge willows this year. Taste the little bitterness at the end."),Yt(18,4,"Taking a rubbing of roots at the old wall","work","Yesterday these roots stopped above the lintel. Hold the paper while I mark where they reach today."),Nt(So,"Sealing parcels for the coastal steps","work","Wax around the neck. Mist Harbor can salt a jar through two bags and a wooden box."),Nt(So,"Asleep on the settle beside the cooling stove","rest","If the kettle sings, lift it off the hook.")]),gr("glade-carter","glade","Noll Pike","Carter and night tapster","#b08b72","tools",[Nt(mn,"Sleeping in the loft after the late tap","rest","Edda sets the barley on. I sleep until the first freight tally is due."),Yt(19,12,"Greasing the cart axle for the climb","work","The ridge is easy with empty wheels. Loaded, you hear every stone through the reins."),Nt(mn,"Settling the freight tally over lunch","sit","Two jugs for the men who unloaded. Edda keeps the reckonings on the back of the breadboard."),Nt(mn,"Splicing a harness strap in a patch of window light","work","Day like this, a candle wastes tallow. Bring that buckle to the window."),Nt(mn,"Setting stools along the long table","work","Come in. Hal deals, Edda pours, and the loser tells something true."),Nt(mn,"Keeping the late tap while the innkeeper sleeps","watch","A little ale or a bed upstairs? Step lightly past the stove. Edda has been up since dawn.")]),gr("glade-lamplighter","glade","Kit Fen","Lamplighter","#baa977","lantern",[Yt(11,13,"Trimming the common lamp after the night watch","work","See the soot above the glass? Last night the flame leaned east until morning."),Nt(mn,"Sleeping behind the loft curtain after the watch","rest","Wake me for smoke. The rest can wait until the shadows lengthen."),Nt(mn,"Mending a wick over a bowl of broth","sit","Shorter wicks for the windy road. The sheltered lamps can take this longer braid."),Nt(fi("market-chandlery"),"Collecting oil and a gate wick from Oren","work","He braids a longer wick for the gate. The rest of these tins go round the market."),Yt(18,9,"Lighting the market and gate lamps","work","If you lose your friends on the road, wait at the inn lamp. I light that one first."),Yt(11,13,"Watching the inn lamp from the common","watch","Three sets of wheels tonight. I counted three coming in and only two going out.")]),gr("knellwater-sounding-keeper","mistHarbor","Mara, sounding keeper","Measures the water for the ferry","#ba9871","tools",[Yt(32,6,"Reading the sounding post","work","See that copper nail? At low water I could once walk a horse to the bell. Now the sounding line goes down twice its length."),Yt(35,12,"Checking the bell cradle","work","I took the clapper out myself after the wreck. Sold the bronze to pay the widows. Still they hear the thing."),Yt(39,5,"Resting in the reed hammock on the dry bank","rest","Take a friend up to the post. Leave another by the bell. When it rings, ask which of them felt it first. Meet at the quay."),Yt(38,16,"Counting fares under the lamp","work","They still bring a penny down to this quay for the ones we lost. I keep a lamp over the slate so they can find the names."),Yt(39,17,"Holding the last ferry","watch","The ferry goes to Amber Reach. For Shorelight Inn, stay on the planks west into Mist Harbor. They keep a fire after dark."),Yt(37,12,"Listening at the handrail","watch","Here. Put your hand on the rail. First the iron goes cold. Then you hear it.")]),...Yg]);function Zc(i){const t=(Number.isFinite(i)?Math.max(0,i):0)%lr,n=ta.findLastIndex(r=>t>=r.hour*6e4);return{phase:ta[n].id,label:ta[n].name,phaseIndex:n,elapsed:t}}const Jc=new Map;function $g(i,e){const t=i+":"+e.x+","+e.y,n=Jc.get(t);if(n)return n;const r=[];for(const[s,a]of[[1,0],[0,1],[-1,0],[0,-1]]){const o={x:e.x+s,y:e.y+a};po(i,o.x,o.y)&&Xg(i,e,o)&&r.push(o)}return Number.isInteger(e.x)&&Number.isInteger(e.y)&&Jc.set(t,r),r}function Qg(i,e,t){if(!uo[i]||!po(i,e.x,e.y)||!po(i,t.x,t.y)||!ho(i,e,t))return[];if(e.x===t.x&&e.y===t.y)return[{x:e.x,y:e.y}];const n=o=>o.x+","+o.y,r=n(t),s=[e],a=new Map([[n(e),null]]);for(let o=0;o<s.length;o++){const l=s[o];for(const c of $g(i,l)){const h=n(c);if(!a.has(h)){if(a.set(h,l),h===r){const u=[{x:c.x,y:c.y}];for(let d=l;d;d=a.get(n(d)))u.push({x:d.x,y:d.y});return u.reverse()}s.push(c)}}}return[]}Mo.find(i=>i.id==="knellwater-sounding-keeper");const $c=new Map,na=new Map,jg=new Map(Mo.map((i,e)=>[i.id,e<6?0:e%8*1200]));for(const i of Mo)na.has(i.regionId)||na.set(i.regionId,[]),na.get(i.regionId).push(i);const e0={"knellwater-sounding-keeper":[["cradleRepaired",["day"],"Sounding the newly braced bell frame","That oak has taken the weight at last. Put a hand on it. You can still feel the knock come up through the ground."],["vigil",["night"],"Steadying the night tapers on the handrail","The quay is lit for every family on my slate. Mind your sleeve when you pass the candles."]],"glade-lamplighter":[["oilLow",["evening","night"],"Keeping the gate and inn lamps alight","That is the last tin. The market stays dark till the next oil load; walk by the gate and inn."]],"market-baker":[["ryeLow",["day","meal","afternoon"],"Cutting the remaining loaves into half portions","Half loaves today. I have kept the starter alive for the next sack from Waystone."]],"market-chandler":[["oilLow",["day","afternoon"],"Setting aside the last oil tins for the watch","These two are marked GATE and INN. The next delivery goes out on Kit’s round."]],"glade-bridgekeeper":[["timberReady",["day","afternoon"],"Fitting delivered timber at the shaving bench","Those blue-ended lengths came in from the brook. Help me hold this one level."]],"old-wall-bell-keeper":[["vigil",["evening","night"],"Keeping the vigil lamp at the chapel","Set your candle here. We read the names slowly so the families can hear them."]],"old-wall-archivist":[["vigil",["afternoon","evening"],"Reading the burial roll for the vigil","Leave a space for a late name. We write it only after the family comes."]],"harbor-lamplighter":[["oilLow",["evening","night"],"Shielding the last harbor guide light","I am saving the last fill for the dock steps. Take the lit route home."]]},t0={"market-baker":{phase:"day",kind:"flour",label:"a flour sack"},"glade-lamplighter":{phase:"evening",kind:"oil",label:"lamp oil"},"harbor-lamplighter":{phase:"evening",kind:"oil",label:"a marked oil can"},"brook-sawyer":{phase:"day",kind:"timber",label:"a bundle of cut timber"}};function n0(i,e,t){var E;const n=jg.get(i.id);n&&(e=Zc(e.elapsed+lr-n));const r=i.stops[e.phaseIndex],s=i.stops[(e.phaseIndex+i.stops.length-1)%i.stops.length],a=i.regionId+":"+s.x+","+s.y+">"+r.x+","+r.y;let o=$c.get(a);if(!o){if(o=Qg(i.regionId,s,r),!o.length)throw Error("Resident route must remain on walkable ground: "+i.id+" / "+e.phase);$c.set(a,o)}const l=Math.min(o.length-1,(e.elapsed-ta[e.phaseIndex].hour*6e4)/Zg),c=Math.floor(l),h=l-c,u=o[c],d=o[Math.min(c+1,o.length-1)],f=l<o.length-1,p=f?null:r.buildingId??null,x=r.buildingId?fi(r.buildingId):null,m=t&&((E=e0[i.id])==null?void 0:E.find(([S,_])=>t[S]&&_.includes(e.phase))),g=(m==null?void 0:m[2])??r.activity,y=t0[i.id],v=f&&(y==null?void 0:y.phase)===e.phase,M=v?"Carrying "+y.label:"Walking";return{id:i.id,regionId:i.regionId,settlementId:i.settlementId,wardId:i.wardId,buildingId:p,homeId:i.homeId,workplaceId:i.workplaceId,relationship:i.relationship,name:i.name,role:i.role,color:i.color,task:i.task,x:u.x+(d.x-u.x)*h,y:u.y+(d.y-u.y)*h,moving:f,heading:Math.atan2(d.y-u.y,d.x-u.x),loadKind:(y==null?void 0:y.kind)??null,carrying:!!v,workProp:f?null:r.workProp??null,activity:f?M+(x?" to "+x.name:" along the road"):g,destination:g,posture:f?"walk":r.posture,line:(m==null?void 0:m[3])??r.line,phase:e.phase,label:"Resident · NPC"}}function i0(i,e,t=null,n={}){const r=na.get(i);if(!r)return[];const s=Zc(e),a=[];for(const o of r){if(t&&!o.stops.some(c=>c.buildingId===t)||n.position&&!ho(i,n.position,o.stops[0]))continue;const l=n0(o,s,n.conditions);l.buildingId===t&&a.push(l)}return a}function r0(i,e){return!!i&&!!e&&(i.regionId||"glade")===e.regionId&&Number.isFinite(i.x)&&Number.isFinite(i.y)&&(i.buildingId??null)===(e.buildingId??null)&&Math.hypot(i.x-e.x,i.y-e.y)<=Kg&&(!!e.buildingId||qg(e.regionId,i,e))}function Qc(i){for(const e of Object.values(i))e&&typeof e=="object"&&!Object.isFrozen(e)&&Qc(e);return Object.freeze(i)}const jc=Qc({ranger:{id:"ranger",name:"Ranger",color:"#9bbd70",role:"Wilds scout",attackName:"Thorn Arrow",attackStyle:"arrow",description:"Living longbow · 3-tile range",lore:"The Briarwardens remember every path the Hollow King has tried to erase. They bind their arrows with living thorn and guide lost travelers home by the light of the moon.",damage:14,range:3,armor:1,equipment:[{id:"briarwake-longbow",name:"Briarwake Longbow",slot:"Weapon",rarity:"Uncommon",description:"A living yew bow strung with moon-silk. Its steady arrows shape your 14-damage, 3-tile basic attack."},{id:"trailkeeper-leathers",name:"Trailkeeper Leathers",slot:"Armor",rarity:"Uncommon",description:"Moss-soft hunting leathers woven for the old trails. Their protection is included in your 1 armor."},{id:"wayfarers-locket",name:"Wayfarer’s Locket",slot:"Relic",rarity:"Uncommon",description:"A pressed fern rests behind its glass: a reminder that a homeward path always exists."}],skills:[{id:"briar-shot",name:"Briar Shot",type:"strike",target:"enemy",damage:28,range:4,cooldownMs:9e3,description:"Loose a thorn-bound arrow at the nearest foe within 4 tiles for 28 damage."},{id:"field-dressing",name:"Field Dressing",type:"heal",target:"self",heal:22,cooldownMs:14e3,description:"Bind your wounds with bitterleaf and restore 22 health."}]},knight:{id:"knight",name:"Knight",color:"#d7a66b",role:"Lantern vanguard",attackName:"Oathblade Slash",attackStyle:"blade",description:"Oathbound blade · 2-tile range",lore:"When the roads went dark, the Lantern Order carried a spark from the last hearth into the woods. Its knights swear to stand between the Hollow King and anyone who still has a story to tell.",damage:22,range:2,armor:3,equipment:[{id:"hearthsworn-blade",name:"Hearthsworn Blade",slot:"Weapon",rarity:"Uncommon",description:"A broad blade tempered beside the last hearth. Its weight gives your basic attack 22 damage at 2-tile range."},{id:"lantern-guard-plate",name:"Lantern Guard Plate",slot:"Armor",rarity:"Uncommon",description:"Burnished plates stamped with an unlit sun. Their protection is included in your 3 armor."},{id:"ember-standard",name:"Ember Standard",slot:"Relic",rarity:"Uncommon",description:"A scrap of the Order’s first banner, carried for every traveler its bearer promises to protect."}],skills:[{id:"oathbound-strike",name:"Oathbound Strike",type:"strike",target:"enemy",damage:34,range:2,cooldownMs:1e4,description:"Drive your oath into the nearest foe within 2 tiles for 34 damage."},{id:"lantern-ward",name:"Lantern Ward",type:"ward",target:"self",ward:24,durationMs:1e4,cooldownMs:16e3,description:"Raise a lantern-lit guard that absorbs up to 24 incoming damage for 10 seconds."}]},mage:{id:"mage",name:"Mage",color:"#a88cdb",role:"Glade arcanist",attackName:"Arcane Bolt",attackStyle:"arcane",description:"Arcane bolt · 3-tile range",lore:"Glade mages learn magic from stories rather than books: a river’s first journey, a fallen star’s last wish. They keep those small wonders alive where the Hollow King’s silence begins.",damage:18,range:3,armor:1,equipment:[{id:"gladeglass-wand",name:"Gladeglass Wand",slot:"Weapon",rarity:"Uncommon",description:"A branch of translucent gladeglass. It focuses the 18-damage arcane bolt of your 3-tile basic attack."},{id:"living-ink-robes",name:"Robes of Living Ink",slot:"Armor",rarity:"Uncommon",description:"Written charms drift across the cloth like slow constellations. Their protection is included in your 1 armor."},{id:"starwater-lens",name:"Starwater Lens",slot:"Relic",rarity:"Uncommon",description:"A single bead of reflected starlight, sealed in glass before the sky forgot its name."}],skills:[{id:"arcane-pulse",name:"Arcane Pulse",type:"area",target:"enemy",damage:22,range:3,radius:2,cooldownMs:12e3,description:"Burst around the nearest foe within 3 tiles, dealing 22 damage to enemies within 2 tiles of it."},{id:"star-mend",name:"Star Mend",type:"heal",target:"self",heal:24,cooldownMs:14e3,description:"Draw a familiar constellation over your wounds and restore 24 health."}]},bard:{id:"bard",name:"Bard",color:"#dc9ab8",role:"Resonant storyteller",attackName:"Silverstring Note",attackStyle:"notes",description:"Silverstring lute · Party support",lore:"The Last Chorus travels from hearth to hearth, collecting the names the Hollow King would steal. A bard’s song can turn a lonely campfire into a company, or make a monster remember fear.",damage:12,range:3,armor:1,equipment:[{id:"silverstring-lute",name:"Silverstring Lute",slot:"Weapon",rarity:"Uncommon",description:"Seven silver strings resonate with remembered courage. Your basic notes deal 12 damage at 3-tile range."},{id:"roadsong-coat",name:"Roadsong Coat",slot:"Armor",rarity:"Uncommon",description:"Every embroidered patch marks a town that welcomed the Chorus. Its protection is included in your 1 armor."},{id:"last-verse-brooch",name:"Last Verse Brooch",slot:"Relic",rarity:"Uncommon",description:"A tiny songbird cast from a broken bell. The final verse is engraved beneath its wing."}],skills:[{id:"dissonant-chord",name:"Dissonant Chord",type:"area",target:"enemy",damage:18,range:3,radius:2,cooldownMs:1e4,description:"Strike a discord around the nearest foe within 3 tiles, dealing 18 damage to foes within 2 tiles of it."},{id:"song-of-mending",name:"Song of Mending",type:"heal",target:"party",heal:18,radius:4,cooldownMs:14e3,description:"Restore 18 health to yourself and active companions within 4 tiles."}]},cleric:{id:"cleric",name:"Cleric",color:"#e8d49a",role:"Keeper of first light",attackName:"Dawnlight Strike",attackStyle:"radiance",description:"Dawncandle mace · Party healing",lore:"The Dawnkeepers do not worship an absent sun. They tend the first light that rises in a frightened heart, carrying small candles into places where the Hollow King has declared the night eternal.",damage:16,range:2,armor:2,equipment:[{id:"dawncandle-mace",name:"Dawncandle Mace",slot:"Weapon",rarity:"Uncommon",description:"A brass flanged mace cradling an undying candle. Its blessed strikes deal 16 damage at 2-tile range."},{id:"first-light-vestments",name:"Vestments of First Light",slot:"Armor",rarity:"Uncommon",description:"Ivory cloth over a quiet ringmail lining. Their protection is included in your 2 armor."},{id:"reliquary-bell",name:"Reliquary Bell",slot:"Relic",rarity:"Uncommon",description:"Its clear note honors those who carried the light before you, and those still searching for it."}],skills:[{id:"dawnfire",name:"Dawnfire",type:"strike",target:"enemy",damage:30,range:3,cooldownMs:1e4,description:"Call a ray of first light onto the nearest foe within 3 tiles for 30 damage."},{id:"sanctuary",name:"Sanctuary",type:"heal",target:"party",heal:30,radius:3,cooldownMs:16e3,description:"Restore 30 health to yourself and active companions within 3 tiles."}]},wizard:{id:"wizard",name:"Wizard",color:"#87b9e8",role:"Runebound scholar",attackName:"Runic Spark",attackStyle:"runes",description:"Runic staff · Long-range control",lore:"The Starfall Collegium survived by hiding its library inside a single unfinished spell. Its wizards study every rune with care: one correctly spoken word may someday unmake the Hollow King’s crown.",damage:20,range:4,armor:0,equipment:[{id:"ash-script-staff",name:"Ash-Script Staff",slot:"Weapon",rarity:"Uncommon",description:"A scholar’s staff inscribed with a patient spiral of runes. Your basic spell deals 20 damage at 4-tile range."},{id:"runebound-mantle",name:"Runebound Mantle",slot:"Armor",rarity:"Uncommon",description:"The Collegium’s midnight-blue traveling mantle favors study over armor; its base armor is 0."},{id:"unwritten-grimoire",name:"Unwritten Grimoire",slot:"Relic",rarity:"Uncommon",description:"Blank pages wait for spells you can prove, not merely repeat. The first page bears your own name."}],skills:[{id:"frost-circle",name:"Frost Circle",type:"area",target:"enemy",damage:24,range:4,radius:2,cooldownMs:12e3,description:"Trace a ring of frost around the nearest foe within 4 tiles, dealing 24 damage to foes within 2 tiles of it."},{id:"runic-ward",name:"Runic Ward",type:"ward",target:"self",ward:24,durationMs:8e3,cooldownMs:16e3,description:"Inscribe a ward that absorbs up to 24 incoming damage for 8 seconds."}]},sorcerer:{id:"sorcerer",name:"Sorcerer",color:"#e08b66",role:"Cinderblood channeler",attackName:"Cinder Surge",attackStyle:"embers",description:"Innate emberstorm · Burst magic",lore:"No school teaches the storm that lives in a sorcerer’s blood. Those called Cinderborn hear the world’s broken heartbeat, and answer with a fire the Hollow King can neither command nor extinguish.",damage:21,range:3,armor:0,equipment:[{id:"emberglass-focus",name:"Emberglass Focus",slot:"Weapon",rarity:"Uncommon",description:"A shard of cooled lightning steadies your innate power. Your basic surge deals 21 damage at 3-tile range."},{id:"stormthread-wraps",name:"Stormthread Wraps",slot:"Armor",rarity:"Uncommon",description:"Loose storm-gray cloth lets your magic breathe. It offers no additional armor; base armor is 0."},{id:"cinderblood-charm",name:"Cinderblood Charm",slot:"Relic",rarity:"Uncommon",description:"A warm black stone from the night your power first answered. It flickers when you remember why."}],skills:[{id:"cinder-burst",name:"Cinder Burst",type:"area",target:"enemy",damage:30,range:3,radius:2,cooldownMs:14e3,description:"Unleash embers around the nearest foe within 3 tiles, dealing 30 damage to foes within 2 tiles of it."},{id:"storm-lance",name:"Storm Lance",type:"strike",target:"enemy",damage:38,range:4,cooldownMs:1e4,description:"Channel a narrow bolt of innate lightning into the nearest foe within 4 tiles for 38 damage."}]},monk:{id:"monk",name:"Monk",color:"#70bcb0",role:"Disciple of the quiet river",attackName:"Quiet River Palm",attackStyle:"palm",description:"Focused fists · Swift melee",lore:"At Quiet River monastery, the first lesson is to listen and the last is to act without hatred. Its wandering monks meet the Hollow King’s hunger with a stillness no stolen crown can purchase.",damage:17,range:2,armor:1,equipment:[{id:"quiet-river-handwraps",name:"Quiet River Handwraps",slot:"Weapon",rarity:"Uncommon",description:"Simple linen wraps keep every strike deliberate. Your focused basic attack deals 17 damage at 2-tile range."},{id:"riverstone-robes",name:"Riverstone Robes",slot:"Armor",rarity:"Uncommon",description:"Travel-worn robes stitched for a free and balanced stance. Their protection is included in your 1 armor."},{id:"stillwater-beads",name:"Stillwater Beads",slot:"Relic",rarity:"Uncommon",description:"Each smooth bead marks a kindness offered on the road, never a victory taken from it."}],skills:[{id:"flurry-of-petals",name:"Flurry of Petals",type:"strike",target:"enemy",damage:32,range:2,cooldownMs:8e3,description:"Land a precise sequence of blows on the nearest foe within 2 tiles for 32 damage."},{id:"still-water",name:"Still Water",type:"heal",target:"self",heal:24,cooldownMs:14e3,description:"Gather your breath, settle your stance, and restore 24 health."}]},"death-knight":{id:"death-knight",name:"Death Knight",color:"#b9a7ef",role:"Veiled guardian",attackName:"Veiled Strike",attackStyle:"generic",description:"Draconian visitor · Level ???",lore:"A Draconian guardian walks between the verses of the waking woods. Their ancient armor shelters a quiet oath: lend strength to a company without taking its story away.",damage:0,range:2,armor:0,equipment:[{id:"sss-grave-of-stars",name:"Grave of Stars",slot:"Weapon",rarity:"SSS",description:"An SSS runeblade tempered to the company it protects. Its strikes scale to the active adventurers in the party."},{id:"sss-night-sovereign-plate",name:"Night Sovereign Plate",slot:"Armor",rarity:"SSS",description:"SSS obsidian dragonscale plate. Undying Oath grants its authorized visiting guardian invulnerability."},{id:"sss-black-sun-signet",name:"Black Sun Signet",slot:"Relic",rarity:"SSS",description:"SSS regalia bearing a nameless crest. Its Guardian Boon restores nearby adventurers without changing their rewards."}],skills:[{id:"soul-reap",name:"Veiled Strike",type:"strike",target:"enemy",damage:0,range:2,cooldownMs:700,description:"Strike the nearest hostile creature with power and reach scaled to the active party. This ability does not target players."},{id:"guardian-boon",name:"Guardian Boon",type:"heal",target:"party",heal:15,radius:4,cooldownMs:6e3,description:"Restore 15 health to active adventurers in your party within 4 tiles. Recovers in 6 seconds."},{id:"undying-oath",name:"Undying Oath",type:"passive",target:"self",cooldownMs:0,description:"Invulnerability. A visiting guardian takes no incoming damage."}]}}),eh={skinTone:[{id:"porcelain",label:"Porcelain",color:"#f0d6c3"},{id:"warm",label:"Warm",color:"#dca77d"},{id:"olive",label:"Olive",color:"#bd946b"},{id:"umber",label:"Umber",color:"#a16d4e"},{id:"deep",label:"Deep",color:"#744b38"},{id:"ebony",label:"Ebony",color:"#4d342e"}],hairColor:[{id:"chestnut",label:"Chestnut",color:"#694330"},{id:"black",label:"Black",color:"#29272b"},{id:"flaxen",label:"Flaxen",color:"#d5b978"},{id:"auburn",label:"Auburn",color:"#a3593b"},{id:"silver",label:"Silver",color:"#d1d6d2"},{id:"midnight",label:"Midnight",color:"#41465f"}],hairStyle:[{id:"cropped",label:"Cropped"},{id:"long",label:"Long"},{id:"braid",label:"Braided"},{id:"shaved",label:"Shaved"}],outfit:[{id:"class",label:"Class colors",color:null},{id:"moss",label:"Moss",color:"#86a768"},{id:"ocean",label:"Ocean",color:"#6b9fb8"},{id:"plum",label:"Plum",color:"#a57ca9"},{id:"rust",label:"Rust",color:"#bd7b57"},{id:"ivory",label:"Ivory",color:"#d7cbb0"}],accent:[{id:"gold",label:"Gold",color:"#dfc178"},{id:"silver",label:"Silver",color:"#c5d2d6"},{id:"copper",label:"Copper",color:"#cf9271"}],build:[{id:"balanced",label:"Balanced"},{id:"slender",label:"Slender"},{id:"broad",label:"Broad"}]};function s0(){return{skinTone:"warm",hairColor:"chestnut",hairStyle:"cropped",outfit:"class",accent:"gold",build:"balanced"}}function a0(i){const e=i&&typeof i=="object"?i:{},t=s0();for(const[n,r]of Object.entries(eh))r.some(s=>s.id===e[n])&&(t[n]=e[n]);return t}function o0(i,e="#9bbd70"){const t=a0(i),n=a=>eh[a].find(o=>o.id===t[a]).color,r=typeof e=="string"&&/^#[0-9a-f]{6}$/i.test(e)?e:"#9bbd70",s={balanced:{widthScale:1,heightScale:1},slender:{widthScale:.89,heightScale:1.05},broad:{widthScale:1.13,heightScale:.98}};return{skin:n("skinTone"),hair:n("hairColor"),outfit:n("outfit")||r,accent:n("accent"),hairStyle:t.hairStyle,...s[t.build]}}function _r(i){return()=>(i=Math.imul(i,1664525)+1013904223>>>0,i/4294967296)}function bo(i,e){const t=Float32Array.from({length:i*i},e),n=(r,s)=>t[s%i*i+r%i];return(r,s)=>{const a=r*i,o=s*i,l=Math.floor(a),c=Math.floor(o),h=a-l,u=o-c,d=h*h*(3-2*h),f=u*u*(3-2*u);return wn.lerp(wn.lerp(n(l,c),n(l+1,c),d),wn.lerp(n(l,c+1),n(l+1,c+1),d),f)}}function wo(i,e,t=!1){const n=new Ns(i,e,e,1023);return n.wrapS=n.wrapT=1e3,n.magFilter=1006,n.minFilter=1008,n.generateMipmaps=!0,t&&(n.colorSpace=Ot),n.needsUpdate=!0,n}function Ai(i,e,t){const r=_r(i),s=bo(5,r),a=bo(25,r),o=bo(100,r),l=new Uint8Array(256*256*4),c=new Uint8Array(l.length);for(let h=0;h<256;h++)for(let u=0;u<256;u++){const d=u/256,f=h/256,p=s(d,f),x=a(d,f),m=o(d,f);let g=.32*p+.25*x+.14*m,y=.67+g*.71,v=Math.max(0,p+.22*x-.69)*.78;if(e==="stone"||e==="pavers"||e==="slate"){const S=e==="pavers"?10:e==="slate"?12:6,_=e==="pavers"||e==="slate"?8:4,b=f*S+(x-.5)*.16+.021*Math.sin(d*87),R=Math.sin(Math.floor(b)*13.9)*.29,A=d*_+Math.floor(b)%2*.5+R+(p-.5)*.19,C=Math.min(Math.abs(b-Math.round(b)),Math.abs(A-Math.round(A))),L=wn.smoothstep(C,.027,.105),B=.9+.13*Math.sin(Math.floor(A)*129+Math.floor(b)*97+i);g=.29*g+.56*L,y*=(.37+.63*L)*B,v+=(1-L)*Math.max(0,p-.26)*.52}else if(e==="wood"){const S=.5+.5*Math.sin((d+.017*(x-.5))*168+f*3);g=.21*S+.37*g,y*=.69+.39*S}else e==="water"&&(g=.5+.24*Math.sin(d*90+p*3)+.13*Math.sin(f*76+x*2),y=.8+.2*p,v=0);const M=(h*256+u)*4,E=[65,75,43];for(let S=0;S<3;S++)l[M+S]=Math.min(255,Math.round(wn.lerp(t[S]*y,E[S],v))),c[M+S]=Math.round(g*255);l[M+3]=c[M+3]=255}return{map:wo(l,256,!0),bumpMap:wo(c,256)}}function l0(){const i=(e,t={})=>new hi({color:e,roughness:.85,...t});return{soil:i(16777215,{...Ai(31,"earth",[91,102,76]),bumpScale:.14,roughness:.95}),path:i(16777215,{...Ai(76,"pavers",[129,129,119]),bumpScale:.075,roughness:.68}),masonry:i(16777215,{...Ai(51,"stone",[135,137,128]),bumpScale:.11,roughness:.87}),stone:i(8884369,{...Ai(27,"earth",[160,167,163]),bumpScale:.19}),slate:i(16777215,{...Ai(60,"slate",[92,111,136]),bumpScale:.09,roughness:.71}),timber:i(16777215,{...Ai(90,"wood",[113,89,63]),bumpScale:.07}),water:i(5732490,{...Ai(21,"water",[109,163,188]),bumpScale:.16,roughness:.27,metalness:.59}),foliage:i(4939839,{side:2}),bark:i(4732973),brass:i(12030552,{roughness:.36,metalness:.39,emissive:4075556,emissiveIntensity:.24}),iron:i(2698808,{metalness:.41,roughness:.49}),hollow:i(1382433),flame:i(16762747,{emissive:16750411,emissiveIntensity:2.9}),crystal:i(9161692,{emissive:4307927,emissiveIntensity:1.1,roughness:.3})}}function c0(){const e=new Uint8Array(16384);for(let t=0;t<4096;t++){const n=Math.hypot(t%64+.5-32,Math.floor(t/64)+.5-32)/32,r=Math.max(0,1-n);e.set([255,255,255,Math.round(255*r**2.8)],t*4)}return wo(e,64)}function To(i,e=!1){const t=new Set,n=new Set,r=new Set;i.traverse(s=>{var a;s.isInstancedMesh&&s.dispose(),s.isSkinnedMesh&&((a=s.skeleton)==null||a.dispose()),s.geometry&&t.add(s.geometry);for(const o of Array.isArray(s.material)?s.material:[s.material])o&&n.add(o)}),t.forEach(s=>s.dispose()),n.forEach(s=>{if(e)for(const a of Object.values(s))a!=null&&a.isTexture&&r.add(a);s.dispose()}),r.forEach(s=>s.dispose())}const h0=Object.freeze([{regionId:"glade",id:"camp-lantern",x:11,y:13,title:"A light for the road",motif:"lantern",text:"A lantern hangs beside the camp, low enough for a traveller to tend. The road beyond it is open. You may follow the company, look around alone, or stay by the fire a little longer."},{regionId:"glade",id:"bridge-marks",x:6,y:12,title:"Footsteps over water",motif:"post",text:"The bridge rails are smooth where many hands have rested. Below, the brook carries leaves past the same stones. You note the crossing in your journal: a useful way home, not a promise to go farther."},{regionId:"glade",id:"ivy-stones",x:18,y:4,title:"What the ivy keeps",motif:"stone",text:"Ivy has found the gaps in a low stone wall. Nothing here tells the whole story. You sketch the surviving pattern without guessing at the missing pieces."},{regionId:"glade",id:"shrine-ribbon",x:23,y:6,title:"A kindness left behind",motif:"ribbon",text:"A faded ribbon rests near the shrine. Someone tied it carefully, then went on their way. You leave it where it is and remember the small gesture."},{regionId:"glade",id:"brook-reeds",x:8,y:18,title:"The quiet bank",motif:"reeds",text:"Reeds bend toward the water, then rise again. For a moment the glade is only wind and running water. The camp road is still there when you are ready to return."},{regionId:"amberReach",id:"amber-waystones",x:4,y:13,title:"The road remembers",motif:"stone",text:"Three low stones mark the road through the long grass. Their worn sides face the same direction, toward a gap in the hills. You sketch the shape of that gap: a landmark for a return journey, not an order to keep walking."},{regionId:"amberReach",id:"amber-pool",x:10,y:8,title:"Sky held still",motif:"reeds",text:"A shallow pool keeps a small piece of sky between the ridges. A narrow track curves around its bank rather than through the grass. You follow it slowly, watching the wind move across the reflection."},{regionId:"amberReach",id:"amber-shelter",x:22,y:5,title:"Room for one more",motif:"ribbon",text:"An old shelter holds a dry bench and a peg for a travelling cloak. Someone has swept the doorway. Beyond it, the road bends toward the coast. You leave the place as ready for the next traveller as you found it."},{regionId:"mistHarbor",id:"harbor-tide",x:14,y:16,title:"Marks above the tide",motif:"post",text:"Pale lines on the dock posts show where the tide has been. Above them, a row of small notches counts something else: journeys, perhaps, or seasons. You record what you can see and leave the rest unanswered."},{regionId:"mistHarbor",id:"harbor-lanterns",x:11,y:13,title:"A shoreward light",motif:"lantern",text:"The lantern glass is cloudy with salt, but its warm light still reaches the path. The next lamp east hangs lower. Beyond the salt garden, its light falls on the planks leading into Knellwater Marsh."},{regionId:"mistHarbor",id:"harbor-garden",x:23,y:6,title:"Roots in salt air",motif:"reeds",text:"Tough little plants grow behind a wall of stacked stones. Shells catch the rain between their roots. Someone has made a garden here with what the shore offered, and tended it long enough for it to take hold."},{regionId:"mistHarbor",id:"knellwater-soundings",x:32,y:6,title:"The sounding post",motif:"post",text:"Copper nails mark the ebb on a tarred post. The keeper has cut a little bell beside the lowest nail on each of the last seven days. The older wood has only depth marks. Something started ringing here a week ago."},{regionId:"mistHarbor",id:"knellwater-bell",x:35,y:12,title:"Bell in the mud",motif:"stone",text:"The lip of a bronze ferry bell breaks the mud beside the planks. A crab shelters in its empty clapper ring. One low note rolls up through the soles of your boots. The crab keeps feeding."},{regionId:"mistHarbor",id:"knellwater-ferry-book",x:38,y:16,title:"The last fare",motif:"lantern",text:"A slate under the quay lamp still lists the fares from the night the ferry sank. The keeper has drawn a cross beside each name. One cross has been wiped away with a wet thumb. A penny sits in the chalk dust."},{regionId:"mistHarbor",id:"salt-gauge",x:51,y:12,title:"The salt gauge",motif:"post",text:"A tide scale stands half a day inland. White salt fills its lowest notches. Above your head, the brass marker bears yesterday’s date. No rain has fallen here since spring."},{regionId:"mistHarbor",id:"glass-axle",x:59,y:8,title:"The glass axle",motif:"stone",text:"The wagon axle has turned to clear glass. Eight sets of boot prints leave the wreck for the mountain. A ninth set, pressed into the underside of the glass, follows them."},{regionId:"amberReach",id:"cairn-rope",x:38,y:15,title:"The knotted guide rope",motif:"ribbon",text:"At each turn a guide has tied the rope in a new knot so travellers can count the bends in a whiteout. The last length leads uphill to a cairn. Its knot is still warm."},{regionId:"amberReach",id:"thaw-register",x:44,y:7,title:"The thaw register",motif:"post",text:"A survey stake lists a century of spring thaws. The newest cut lies below the exposed stone. You put your ear there. Far beneath the frost, someone strikes iron three times."},{regionId:"amberReach",id:"sounding-chain",x:8,y:33,title:"The sounding chain",motif:"post",text:"The pilot pays out a fathom of chain. It comes back dusted with dry ash. She wipes the links with her sleeve and moves her mark one notch farther from shore."},{regionId:"amberReach",id:"widow-buoy",x:15,y:29,title:"The widow’s buoy",motif:"lantern",text:"By old harbor custom a family leaves a lamp here until its boat returns. Under the lamp someone has carved the names of the missing. The last name has just been crossed out from the inside."},{regionId:"mistHarbor",id:"ash-fare",x:9,y:34,title:"A fare in ash",motif:"stone",text:"A ring worn smooth in the stone once held a ferryman’s bowl. Someone has left a penny in the hollow. Its face shows the marsh bell, cast whole, with its missing clapper still attached."},{regionId:"mistHarbor",id:"unlit-brazier",x:15,y:29,title:"The cold brazier",motif:"lantern",text:"Ash drifts upward from an unlit bowl. You catch a flake on your wrist. It melts like snow and leaves the smell of a hearth you have never sat beside."},{regionId:"amberReach",id:"contrary-lamp",x:38,y:34,title:"The contrary lantern",motif:"lantern",text:"One white lantern throws two shadows across the paving. You lift your hand. One shadow follows. The other holds a finger to its lips."},{regionId:"amberReach",id:"inverted-well",x:44,y:30,title:"Rain in the well",motif:"stone",text:"Rain climbs from the well toward the roof tiles above you. Between the drops you see a town square reflected in daylight. A child leans over its rim and looks up at your face."}]);function u0(i,e,t){const s=typeof OffscreenCanvas=="function"?new OffscreenCanvas(1200,256):document.createElement("canvas");s.width=1200,s.height=256;const a=s.getContext("2d"),o=_r(28911),l=S=>4*Math.sin(S*.013)+3*Math.sin(S*.027-.5),c=S=>6*Math.sin(S*.035+1)+3*Math.sin(S*.063);a.fillStyle="#57563f",a.fillRect(0,0,1200,256);for(let S=0;S<400;S++){const _=o()*1200,b=o()*256,R=8+o()*42;a.fillStyle=o()>.5?"#4c4d3a70":"#706a4e77",a.beginPath(),a.ellipse(_,b,R,4+o()*6,0,0,Math.PI*2),a.fill()}for(let S=0;S<12;S++){let _=-26+o()*15;for(;_<1200;){const b=8+o()*9,R=o()*3,A=54+S*12.2+l(_)+Math.sin(_*.051+S)*1.85;if(!((S===0||S>9)&&o()<.28)){const L=Math.round(89+o()*33+7*Math.sin(_*.02+S*.2)),B=Math.round(L*.98+o()*4),I=Math.round(L*.89+o()*5);a.fillStyle="rgb("+L+","+B+","+I+")",a.beginPath(),a.moveTo(_+2,A+1+R*.26),a.lineTo(_+b-3,A+R*.4),a.lineTo(_+b-1,A+2+R),a.lineTo(_+b-1.7,A+9+R*.44),a.lineTo(_+b-3,A+10+R*.45),a.lineTo(_+2.5,A+11-R*.14),a.lineTo(_+.3,A+8),a.lineTo(_+.8,A+2.2),a.closePath(),a.fill(),a.strokeStyle="rgba(42,40,32,.75)",a.lineWidth=1.1,a.stroke(),a.strokeStyle="rgba(210,204,172,.48)",a.lineWidth=.85,a.beginPath(),a.moveTo(_+2,A+2),a.lineTo(_+b-3,A+1+R*.4),a.stroke()}_+=b}}for(let S=0;S<6500;S++){const _=o()*1200,b=o()*256,R=o()*1.6+.35;a.fillStyle=o()<.5?"#b8a9833b":"#282b2359",a.fillRect(_,b,R*(1+o()),R)}for(const S of[95,151])for(let _=0;_<18;_++){let b=o()*17;for(;b<1200;){const R=9+o()*79,A=(o()-.5)*9,C=L=>S+l(L)+A+3*Math.sin(L*.012+.31*S);a.strokeStyle=_%3?"#3b362c29":"#b4a68531",a.lineWidth=.7+o()*2.4,a.beginPath(),a.moveTo(b,C(b)),a.quadraticCurveTo(b+R/2,C(b+R/2),b+R,C(b+R)),a.stroke(),b+=R+o()*33}}for(let S=0;S<28;S++){const _=o()*1200,b=(S%2?44:204)+l(_)+c(_)*.38,R=4+o()*12;a.fillStyle="#454d41",a.beginPath(),a.ellipse(_,b,R,2.6,0,0,Math.PI*2),a.fill(),a.strokeStyle="#a4ac975e",a.lineWidth=1,a.beginPath(),a.moveTo(_-R*.6,b+.8),a.lineTo(_+R*.45,b),a.stroke()}const h=typeof OffscreenCanvas=="function"?new OffscreenCanvas(1200,256):document.createElement("canvas");h.width=1200,h.height=256;const u=h.getContext("2d");for(let S=0;S<1200;S+=4){const _=8+l(S)+c(S),b=245+l(S)-c(S),R=u.createLinearGradient(0,_,0,b);R.addColorStop(0,"transparent"),R.addColorStop(.088,"white"),R.addColorStop(.91,"white"),R.addColorStop(1,"transparent"),u.fillStyle=R,u.fillRect(S,0,4,256)}u.globalCompositeOperation="destination-in";const d=u.createLinearGradient(0,0,1200,0);d.addColorStop(0,"transparent"),d.addColorStop(.08,"white"),d.addColorStop(.86,"white"),d.addColorStop(1,"transparent"),u.fillStyle=d,u.fillRect(0,0,1200,256),a.globalCompositeOperation="destination-in",a.drawImage(h,0,0);const f=new Nr(s);f.colorSpace=Ot,f.anisotropy=2;const p=new hi({map:f,transparent:!0,depthWrite:!1,roughness:.86,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),x=6.45*e,m=21.7*e,g=11.19*e,y=13.91*e,v=new xn(m-x,y-g,32,6);v.rotateX(-Math.PI/2),v.translate((m+x)/2,0,(y+g)/2);const M=v.attributes.position;for(let S=0;S<M.count;S++){const _=M.getX(S),b=M.getZ(S);M.setY(S,t(_,b)+.03)}v.computeVertexNormals();const E=new kt(v,p);E.receiveShadow=!0,i.add(E),d0(i,e,t)}function d0(i,e,t){const s=typeof OffscreenCanvas=="function"?new OffscreenCanvas(128,256):document.createElement("canvas");s.width=128,s.height=256;const a=s.getContext("2d"),o=_r(4481),l=a.createLinearGradient(0,0,128,0);l.addColorStop(0,"#58513b00"),l.addColorStop(.19,"#6d6249b0"),l.addColorStop(.44,"#83745be8"),l.addColorStop(.7,"#74664fd8"),l.addColorStop(1,"#56513c00"),a.fillStyle=l,a.fillRect(0,0,128,256);for(let E=0;E<2200;E++){const S=o()*128,_=o()*256;Math.abs(S-128/2)>45+6*Math.sin(_*.1)||(a.fillStyle=o()>.4?"#b0a17d52":"#423d354f",a.fillRect(S,_,.7+o()*3,.7+o()*2))}for(let E=0;E<11;E++)for(let S=0;S<2;S++){const _=29+S*32+8*o()+8*Math.sin(E),b=E*24+o()*6,R=15+o()*16,A=8+o()*7;a.beginPath(),a.moveTo(_,b+2),a.lineTo(_+R*.55,b),a.lineTo(_+R,b+A*.27),a.lineTo(_+R*.92,b+A*.84),a.lineTo(_+R*.25,b+A),a.lineTo(_-2,b+A*.64),a.closePath(),a.fillStyle=E%3?"#9d9882":"#898a77",a.fill(),a.strokeStyle="#4f5147",a.lineWidth=1.5,a.stroke(),a.beginPath(),a.moveTo(_,b+2),a.lineTo(_+R*.55,b+1),a.lineTo(_+R*.92,b+A*.27),a.strokeStyle="#c3b99d",a.lineWidth=1.1,a.stroke()}a.globalCompositeOperation="destination-in";const c=a.createLinearGradient(0,0,0,256);c.addColorStop(0,"transparent"),c.addColorStop(.11,"white"),c.addColorStop(.94,"white"),c.addColorStop(1,"transparent"),a.fillStyle=c,a.fillRect(0,0,128,256);const h=new Nr(s);h.colorSpace=Ot;const u=new hi({map:h,transparent:!0,depthWrite:!1,roughness:.9,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});for(const{door:E,footprint:S}of Zr.filter(_=>_.regionId==="glade"&&_.wardId==="brook")){const _=E.y<S.top,b=_?S.top:S.bottom,R=_?13.28:11.73,A=[],C=[],L=[];for(let U=0;U<=10;U++){const k=U/10,z=wn.lerp(b,R,k),K=E.x+(_?.18:-.12)*Math.sin(k*Math.PI*1.55),G=.34+.19*k;for(const H of[-1,1]){const Z=(K+H*G)*e,ae=z*e;A.push(Z,t(Z,ae)+.052,ae),C.push((H+1)/2,k)}if(U<10){const H=U*2;_?L.push(H,H+1,H+2,H+1,H+3,H+2):L.push(H,H+2,H+1,H+1,H+2,H+3)}}const B=new Tt;B.setAttribute("position",new Ye(A,3)),B.setAttribute("uv",new Ye(C,2)),B.setIndex(L),B.computeVertexNormals();const I=new kt(B,u);I.receiveShadow=!0,I.renderOrder=1,i.add(I)}const d=typeof OffscreenCanvas=="function"?new OffscreenCanvas(128,128):document.createElement("canvas");d.width=128,d.height=128;const f=d.getContext("2d");f.fillStyle="#5d5949",f.fillRect(0,0,128,128);for(let E=0;E<10;E++){const _=E*12.8;let b=E%2?-10:-1;for(;b<129;){const R=15+o()*9,A=77+o()*37,C=Math.round(A*1.07),L=Math.round(A*1.03),B=Math.round(A*.89);f.fillStyle="rgb("+C+","+L+","+B+")",f.beginPath(),f.roundRect(b+1.1,_+.8,R-1.9,12.8-2,2+o()*1.8),f.fill(),f.strokeStyle="#cac4a43b",f.lineWidth=1,f.beginPath(),f.moveTo(b+3,_+2),f.lineTo(b+R-3,_+1.7),f.stroke(),b+=R}}for(let E=0;E<920;E++)f.fillStyle=E%2?"#beb09031":"#36392e34",f.fillRect(o()*128,o()*128,1+o()*2,1.4);f.globalCompositeOperation="destination-in";const p=f.createLinearGradient(0,0,128,0);p.addColorStop(0,"transparent"),p.addColorStop(.12,"white"),p.addColorStop(.88,"white"),p.addColorStop(1,"transparent"),f.fillStyle=p,f.fillRect(0,0,128,128);const x=u.clone();x.map=new Nr(d),x.map.colorSpace=Ot,x.map.wrapT=1e3,x.side=2;const m=[],g=[],y=[];for(const{line:E,wardId:S}of Fg)for(let _=1;_<E.length;_++){const[b,R]=E[_-1],[A,C]=E[_];if(S==="brook"||R===13&&C===13&&Math.max(b,A)<=17)continue;const L=A-b,B=C-R,I=Math.hypot(L,B),U=Math.ceil(I*3),k=m.length/3,z=S==="drovers"?.67:.54;for(let K=0;K<=U;K++){const G=K/U;for(const H of[-1,1]){const Z=(b+L*G-H*B/I*z)*e,ae=(R+B*G+H*L/I*z)*e;m.push(Z,t(Z,ae)+.042,ae),g.push((H+1)/2,G*I/1.55)}if(K<U){const H=k+K*2;y.push(H,H+1,H+2,H+1,H+3,H+2)}}}const v=new Tt;v.setAttribute("position",new Ye(m,3)),v.setAttribute("uv",new Ye(g,2)),v.setIndex(y),v.computeVertexNormals();const M=new kt(v,x);M.receiveShadow=!0,M.renderOrder=1,i.add(M)}function f0(i,e,t,n,r,s,a,o){const{block:l,part:c,cylinder:h,timber:u,windowBay:d,pitchedRoof:f,entrance:p}=a,x=n/2,m=r<=0?t*.31:-t*.31,g=s.id,y=s.wardId==="old-wall",v=y?2.08:1.88,M=y?.98:.65,E=y?e.slate:s.wardId==="market"?e.tiles:e.greenSlate;l(i,e.masonry,0,.24,0,t,.48,n),l(i,y?e.masonry:e.lime,0,(.47+v)/2,0,t-.055,v-.47,n-.055);for(const S of[-1,1]){l(i,e.wood,0,v-.035,S*x,t+.09,.13,.11);for(const _ of[-1,1])l(i,y?e.stone:e.wood,_*(t/2-.055),v/2,S*x,.13,v,.16);y||u(i,e.wood,[S*t*.46,.52,-x-.01],[S*t*.18,v-.11,-x-.01],.105)}if(p(i,e,r,x),t>2.05&&d(i,e,m,1.3,x,.38,.5),g.includes("gatehouse")){l(i,e.stone,0,v+.1,0,t+.23,.2,n+.23);for(const _ of[-1,1])for(let b=0;b<3;b++)l(i,e.masonry,(b-1)*t*.39,v+.38,_*x,.36,.43,.27);const S=l(i,e.iron,-t*.28,v+.8,0,.06,1.53,.065);l(i,e.banner,S.position.x+.29,v+1.3,0,.54,.33,.045).rotation.z=.14;return}if(f(i,e,E,0,0,t+.28,n+.28,v,M),g.includes("chapel")){const S=-t*.18;l(i,e.stone,S,v+M-.02,0,.88,.32,.84);for(const _ of[-1,1])for(const b of[-1,1])l(i,e.masonry,S+_*.32,v+M+.49,b*.27,.11,1.02,.11);c(i,new cn(.7,.66,4),e.greenSlate,S,v+M+1.28,0).rotation.y=Math.PI/4,h(i,e.brass,S,v+M+.53,0,.12,.255,.4),h(i,e.iron,S,v+M+.29,0,.055,.055,.11);for(let _=0;_<5;_++){const b=m+(_%3-.9)*.12,R=x+.27+Math.floor(_/3)*.12;h(i,e.lime,b,.22,R,.039,.052,.35),c(o.vigil,new Un(.048,7,4),e.flame,b,.42,R).scale.y=1.6}}else if(g.includes("weighhouse")){l(i,e.wood,m,.85,x+.46,.85,.1,.49),h(i,e.brass,m,1.12,x+.48,.036,.055,.65),l(i,e.brass,m,1.46,x+.48,.91,.05,.06).rotation.z=-.08;for(const S of[-1,1]){const _=m+S*.36;u(i,e.iron,[_,1.46-S*.032,x+.48],[_,1.17,x+.48],.024),h(i,e.brass,_,1.12,x+.48,.18,.075,.13)}l(i,e.banner,0,1.93,x+.34,t,.07,.68).rotation.x=.17}else if(g.includes("bakehouse")){const S=m*.8;l(i,e.tiles,S,v+.68,-.2,.42,1.57,.46),l(i,e.stone,S,v+1.43,-.2,.54,.13,.56);for(let _=0;_<7;_++){const b=l(i,_%2?e.lime:e.banner,-t*.44+(_+.5)*t*.88/7,1.87,x+.4,t*.88/7,.055,.85);b.rotation.x=.2}l(i,e.cutWood,m,.73,x+.35,.84,.12,.48);for(let _=0;_<4;_++)c(_?o.bread:i,new Un(1,8,4),e.loaf,m+(_%2-.5)*.31,.84,x+.28+Math.floor(_/2)*.18).scale.set(.19,.1,.112)}else if(g.includes("chandlery")){for(const S of[-t*.3,t*.3]){l(i,e.lime,S,v+M+.1,0,.38,.45,.39);for(const _ of[-.2,.2])l(i,e.dark,S,v+M+.13,_,.26,.14,.04);f(i,e,e.lead,S,0,.49,.52,v+M+.32,.19)}h(i,e.brass,m,.45,x+.48,.34,.24,.62),h(i,e.dark,m,.768,x+.48,.29,.29,.025);for(const S of[-1,1])l(i,e.wood,m+S*.37,1.16,x+.48,.065,1.27,.07);l(i,e.cutWood,m,1.74,x+.48,.82,.08,.08);for(let S=0;S<5;S++)h(i,e.loaf,m-.24+S*.12,1.53,x+.48,.035,.048,.35)}else if(g.includes("freight-yard")){const S=-t*.29;l(i,e.wood,S,1.59,x+.22,.19,3.18,.2),u(i,e.wood,[S,2.48,x+.22],[S+.69,3.09,x+.22],.14),l(i,e.cutWood,S+.54,3.12,x+.22,1.32,.18,.19),h(i,e.iron,S+1.02,2.76,x+.22,.024,.024,.73);const _=c(i,new On(.105,.026,5,9,Math.PI*1.55),e.iron,S+1.03,2.33,x+.22);_.rotation.z=.8;for(let b=0;b<4;b++)l(o.timber,e.cutWood,m,.16+b*.12,x+.48,.56,.11,1.08)}else if(g.includes("wheelwright")){for(const S of[0,.18]){const _=m+S,b=x+.39+S;c(i,new On(.46,.065,6,14),e.wood,_,.52,b),h(i,e.iron,_,.52,b,.098,.098,.14).rotation.x=Math.PI/2;for(let R=0;R<4;R++)l(i,e.cutWood,_,.52,b,.045,.84,.065).rotation.z=R*Math.PI/4}l(i,e.wood,0,v+.02,x+.29,t,.1,.62).rotation.x=.29}else if(g.includes("drovers-hall")){l(i,e.banner,m,1.77,x+.38,.98,.065,.81).rotation.x=.14;for(const S of[-1,1])l(i,e.wood,m+S*.42,.85,x+.71,.085,1.69,.085);l(i,e.cutWood,m,.53,x+.51,.88,.09,.41)}else for(const S of[-1,1]){const _=S*n*.22,b=v+M*(1-Math.abs(_)/(x+.14))+.095;l(i,e.lead,m,b,_,.61,.09,.53).rotation.x=S*Math.atan2(M,x+.14),l(i,e.bottle,m,b+.045,_,.49,.065,.41).rotation.x=S*Math.atan2(M,x+.14)}}function p0(i,e,t,n,r){const{block:s,part:a,cylinder:o,timber:l}=r;for(const c of Bc){const h=c.footprint,u=h.right-h.left>h.bottom-h.top,d=(u?h.left:h.top)*e,f=(u?h.right:h.bottom)*e,p=(u?h.top+h.bottom:h.left+h.right)*e/2,x=n(c.id.split("-")[0]+" curtain"),m=Math.ceil((f-d)/1.5);for(let g=0;g<m;g++){const y=d+(g+.5)/m*(f-d),v=u?y:p,M=u?p:y,E=(f-d)/m+.015,S=t(v,M);s(x,i.masonry,v,S+.5,M,u?E:.48,1.07,u?.48:E),s(x,i.stone,v,S+1.07,M,u?E:.57,.13,u?.57:E),s(x,i.masonry,v,S+1.3,M,u?.5:.37,.35,u?.37:.5),(g%4===0||g===m-1)&&(s(x,i.masonry,v,S+.65,M,.68,1.37,.68),s(x,i.stone,v,S+1.39,M,.78,.17,.78))}}for(const c of kc){const h=n(c.wardId),u=/east|brook/.test(c.id),d=u?c.id==="brook-gate"?7.5:26.5:c.x,f=u?c.y:c.id==="ivy-gate"?2.5:18.5,p=c.id==="ivy-gate"?1.4:1.85;for(const x of[-1,1]){const m=(d+(u?0:x*p))*e,g=(f+(u?x*p:0))*e,y=t(m,g);s(h,i.masonry,m,y+.83,g,.63,1.65,.7),s(h,i.stone,m,y+1.7,g,.73,.13,.79),o(h,i.iron,m,y+1.98,g,.088,.13,.53),s(h,i.flame,m,y+2.28,g,.2,.26,.2),a(h,new cn(.225,.22,4),i.iron,m,y+2.49,g).rotation.y=Math.PI/4}}for(const c of Ng.filter(h=>h.regionId==="glade"&&!h.wardId)){const h=n("Outskirts "+c.kind),u=c.x*e,d=c.y*e,f=t(u,d);if(c.kind==="graves")for(let p=0;p<7;p++){const x=u+(p-3)*.67,m=d-.59-p%2*.53,g=s(h,p%3===0?i.masonry:i.stone,x,f+.32,m,.29+p%2*.11,.65,.15);g.rotation.z=Math.sin(p*3)*.18,p%2&&s(h,i.stone,x,f+.5,m,.53,.14,.14)}else if(c.kind==="kiln"){a(h,new Un(1,12,6),i.hollow,u+.6,f,d+.4).scale.set(1.1,.87,.9);for(let x=0;x<7;x++){const m=x*2.399;l(h,i.wood,[u+.6+Math.cos(m),f,d+.4+Math.sin(m)*.8],[u+.61+Math.cos(m)*.45,f+.71,d+.4+Math.sin(m)*.35],.1)}o(h,i.iron,u+.6,f+.87,d+.4,.14,.18,.28)}else if(c.kind==="timber"){for(let p=0;p<7;p++){const x=u-.27+p%4*.26,m=d+.67;o(h,i.cutWood,x,f+.15+Math.floor(p/4)*.22,m,.145,.13,1.62,8).rotation.x=Math.PI/2}for(const p of[-.65,.89])s(h,i.wood,u+p,f+.45,d+.7,.12,.91,.13)}}}function jn(i,e,t,n,r,s){const a=new kt(e,t);return a.position.set(n,r,s),a.castShadow=a.receiveShadow=!0,i.add(a),a}function Re(i,e,t,n,r,s,a,o){return jn(i,new Pn(s,a,o),e,t,n,r)}function ts(i,e,t,n,r,s=r){const a=new D(...t),o=new D(...n),l=Re(i,e,(a.x+o.x)/2,(a.y+o.y)/2,(a.z+o.z)/2,r,a.distanceTo(o),s);return l.quaternion.setFromUnitVectors(new D(0,1,0),o.sub(a).normalize()),l}function th(i,e,t,n,r,s,a,o,l=10){return jn(i,new In(s,a,o,l),e,t,n,r)}function m0(){const i=typeof OffscreenCanvas=="function"?new OffscreenCanvas(160,192):document.createElement("canvas");i.width=160,i.height=192;const e=i.getContext("2d");e.fillStyle="#30291f",e.fillRect(0,0,160,192);for(let n=0;n<20;n++){const r=n*8;e.strokeStyle=n%3?"#3b3022":"#483b2a",e.beginPath(),e.moveTo(r,0),e.bezierCurveTo(r+6,63,r-6,126,r+1,192),e.stroke()}e.lineWidth=5,e.strokeStyle="#c39752",e.strokeRect(8,8,144,176),e.lineWidth=2,e.strokeRect(14,14,132,164),e.fillStyle="#d7a54f",e.beginPath(),e.moveTo(48,79),e.lineTo(80,59),e.lineTo(112,79),e.lineTo(103,84),e.lineTo(98,124),e.lineTo(80,133),e.lineTo(62,124),e.lineTo(57,84),e.closePath(),e.fill(),e.strokeStyle="#e8bd73",e.lineWidth=5,e.beginPath(),e.arc(80,58,10,Math.PI,2*Math.PI),e.stroke(),e.fillStyle="#554329",e.fillRect(65,84,30,36),e.fillStyle="#ffe5a2",e.beginPath(),e.moveTo(79,88),e.quadraticCurveTo(96,112,80,117),e.quadraticCurveTo(67,115,79,88),e.fill(),e.fillStyle="#d4aa6a",e.beginPath(),e.moveTo(46,133),e.quadraticCurveTo(78,153,115,129),e.quadraticCurveTo(87,167,46,133),e.fill();const t=new Nr(i);return t.colorSpace=Ot,new Mi({map:t,toneMapped:!1,side:2})}function Ri(i,e){const t=i.clone();return t.color.set(e),t}function ns(i,e,t,n,r,s,a,o,l){const c=a/2,h=Math.atan2(l,c),u=Math.hypot(c,l);for(const d of[-1,1])Re(i,t,n,o+l/2,r+d*c/2,s,.12,u+.06).rotation.x=d*h,Re(i,e.wood,n,o-.035,r+d*c,s+.09,.15,.12);Re(i,e.lead,n,o+l+.045,r,s+.1,.12,.18);for(const d of[-1,1]){const f=n+d*(s/2-.15),p=new kr;p.moveTo(-c+.13,0),p.lineTo(c-.13,0),p.lineTo(0,l-.09),p.closePath();const x=jn(i,new ir(p,{depth:.055,bevelEnabled:!1}),e.lime,f,o,r);x.rotation.y=Math.PI/2;for(const m of[-1,1])ts(i,e.wood,[f,o,r+m*c],[f,o+l,r],.115,.14)}}function xr(i,e,t,n,r,s,a,o=1){Re(i,e.wood,t,n,r,s+.17,a+.18,.12),Re(i,e.panes,t,n,r+o*.074,s,a,.075),Re(i,e.iron,t,n,r+o*.12,.055,a+.035,.045),Re(i,e.iron,t,n+.065,r+o*.12,s+.035,.05,.045),Re(i,e.stone,t,n-a/2-.055,r+o*.07,s+.25,.1,.22)}function g0(i,e,t,n,r){const s=n+.15;Re(i,e.stone,t,.115,s,1.18,.22,.36),Re(i,e.path,t,.08,n+.38,1.29,.14,.31),Re(i,e.path,t,.046,n+.65,1.41,.08,.28);for(let a=0;a<2;a++)for(let o=0;o<3;o++){const l=Re(i,e.stone,t+(o-1)*.38,.045,n+r-.05+a*.3,.34,.075,.255);l.rotation.y=.04*Math.sin(a*13+o*7)}}function Eo(i,e,t,n){Re(i,e.dark,t,1.04,n+.055,1.05,1.91,.13);for(const s of[-1,1])Re(i,e.wood,t+s*.55,1.08,n+.15,.14,2.09,.22);Re(i,e.wood,t,2.065,n+.15,1.24,.18,.24),Re(i,e.panes,t+.298,1.08,n+.117,.27,1.72,.055);const r=Re(i,e.wood,t-.13,1.065,n+.25,.72,1.78,.12);r.rotation.y=-.38,Re(i,e.iron,t-.15,.67,n+.33,.55,.056,.064).rotation.y=-.38,Re(i,e.brass,t+.13,1.07,n+.39,.075,.09,.08)}function _0(i,e,t,n,r=1){const s=.81*r,a=.32*r,o=[[0,0],[a*.83,0],[a*.94,s*.14],[a,s*.5],[a*.92,s*.87],[a*.81,s],[0,s]];jn(i,new zs(o.map(([l,c])=>new se(l,c)),10),e.wood,t,0,n);for(const l of[.17,.79])th(i,e.iron,t,s*l,n,a*.97,a*.97,.05*r);Re(i,e.brass,t+.05,s+.007,n-.07,.058,.025,.058)}function x0(i,e,t,n,r){const s=n/2;Re(i,e.masonry,0,.37,0,t,.86,n),Re(i,e.lime,0,1.38,0,t-.1,1.73,n-.1);for(const y of[-1,1]){Re(i,e.wood,0,.87,y*(s-.013),t,.14,.14),Re(i,e.wood,0,2.19,y*(s-.013),t+.1,.15,.18);for(const v of[-1,1])Re(i,e.wood,v*(t/2-.085),1.52,y*(s-.01),.18,1.58,.185),Re(i,e.wood,v*(t/2-.05),1.48,0,.12,.14,n)}const a=r>0?-1:1;xr(i,e,a*t*.23,1.44,s-.012,.79,.76),xr(i,e,-t*.23,1.47,-s+.012,.78,.82,-1),xr(i,e,t*.23,1.47,-s+.012,.78,.82,-1),Eo(i,e,r,s),ns(i,e,e.slate,0,0,t+.54,n+.39,2.28,1.12);const o=a*t*.32,l=-n*.21;Re(i,e.masonry,o,2.91,l,.46,1.92,.56),Re(i,e.stone,o,3.84,l,.59,.16,.68),Re(i,e.dark,o,3.93,l,.32,.035,.4);const c=-a*t*.24,h=.38*n;Re(i,e.lime,c,2.83,h,.79,.75,.55),xr(i,e,c,2.85,h+.27,.52,.43),ns(i,e,e.slate,c,h,.96,.76,3.18,.31);const u=Math.atan2(1.12,(n+.39)/2),d=-n*.26,f=2.28+1.12*(1-Math.abs(d)/((n+.39)/2))+.12;Re(i,e.lead,.22,f,d,1.42,.1,.53).rotation.x=-u,Re(i,e.panes,.22,f+.065,d,1.28,.07,.4).rotation.x=-u;for(const y of[-.22,.19,.61])Re(i,e.wood,y,f+.105,d,.055,.045,.43).rotation.x=-u;const p=r+a*.64,x=s+1.24;Re(i,e.wood,p,1.11,x,.135,2.23,.135),Re(i,e.wood,p+a*.31,2.22,x,.79,.13,.14),ts(i,e.wood,[p,1.76,x],[p+a*.38,2.18,x],.09);const m=p+a*.47;for(const y of[-.19,.19])Re(i,e.iron,m+y,2.056,x,.035,.26,.035);const g=jn(i,new xn(1.02,1.12),e.sign,m,1.73,x+.29);return g.rotation.x=-1.04,g.castShadow=!1,_0(i,e,a*(t/2-.2),s+.21,.81),new D(o,3.95,l)}function v0(i,e,t,n,r){const s=n/2;Re(i,e.masonry,0,.24,-n*.12,t,.55,n*.74),Re(i,e.wood,0,1.13,-s+.1,t-.08,2.09,.15);for(const c of[-1,1])Re(i,e.wood,c*(t/2-.11),1.18,.09,.21,2.37,n-.1),ts(i,e.lime,[c*(t/2-.12),.54,s-.22],[c*(t/2-.12),1.87,-s+.25],.11);for(const c of[-s+.09,.19])Re(i,e.wood,0,2.18,c,t+.03,.21,.24);ns(i,e,e.wood,0,-n*.17,t+.34,n*.71,2.26,.69);for(let c=0;c<4;c++){const h=.7+c*.145,u=-t*.3+c*.034;Re(i,c%2?e.cutWood:e.wood,u,h,-n*.17,t*.18,.12,n*.87)}const a=r>0?-t*.19:t*.2;for(const c of[-1,1])Re(i,e.wood,a+c*.42,.54,s-.19,.12,.8,.34);Re(i,e.cutWood,a,.97,s-.19,1.24,.14,.44);const o=Re(i,e.iron,a+.07,1.12,s-.21,.69,.16,.046);o.rotation.z=.16,Re(i,e.wood,a-.31,1.06,s-.21,.2,.12,.12);const l=s+.09;for(const c of[-.37,.37])ts(i,e.cutWood,[a+c,.1,l+.46],[a+c,.67,l+.06],.105);Re(i,e.cutWood,a,.65,l+.075,1.12,.14,.13),Re(i,e.panes,r,1.08,-s+.2,.34,.52,.05)}function y0(i,e,t,n,r){const s=n/2;Re(i,e.masonry,0,.31,0,t,.7,n),Re(i,e.lime,0,1.29,0,t-.1,1.47,n-.09);for(const h of[-1,1])Re(i,e.wood,h*(t/2-.085),1.28,s-.02,.14,1.68,.14),Re(i,e.wood,0,1.99,h*s,t+.1,.13,.15);const a=r>0?-t*.29:t*.29;xr(i,e,a,1.34,s,.78,.7),Eo(i,e,r,s),ns(i,e,e.greenSlate,0,0,t+.3,n+.31,2.08,.83);const o=Math.atan2(.83,(n+.31)/2),l=n*.29,c=2.08+.83*(1-l/((n+.31)/2))+.12;Re(i,e.lead,a,c,l,1.18,.11,1).rotation.x=o,Re(i,e.bottle,a,c+.05,l,1.02,.1,.84).rotation.x=o,Re(i,e.lead,a,c+.12,l,.047,.045,.9).rotation.x=o,Re(i,e.wood,a,.6,s+.25,.93,.24,.38);for(let h=0;h<7;h++){const u=a-.32+h*.1,d=.27+.1*Math.sin(h*3);jn(i,new cn(.095,d,5),e.herb,u,.73+d/2,s+.25+h%2*.075).rotation.z=Math.sin(h*5)*.2}for(const h of[-1,1])Re(i,e.iron,a+h*.48,1.99,s+.16,.035,.05,.36);Re(i,e.wood,a,1.97,s+.31,1.04,.06,.06);for(const[h,u]of[[-.24,.26],[.05,.31],[.32,.24]]){const d=a+h;Re(i,e.wood,d,1.9,s+.31,.026,.16,.026),jn(i,new cn(.095,u,5),e.herb,d,1.81-u/2,s+.31)}}function S0(i,e,t,n,r,s,a){const o={...e,wood:e.timber,dark:e.hollow,lime:Ri(e.stone,13810848),greenSlate:Ri(e.slate,9018496),lead:Ri(e.iron,10201496),cutWood:Ri(e.timber,16768416),bottle:new hi({color:6523521,metalness:.32,roughness:.29,emissive:1584682}),panes:new hi({color:14985060,emissive:15043637,emissiveIntensity:.6,roughness:.48}),tiles:Ri(e.slate,16761489),banner:new hi({color:7377302,roughness:.94}),loaf:Ri(e.stone,14592615),herb:Ri(e.foliage,8556909),sign:m0()};o.path=o.path.clone(),o.path.vertexColors=!1;const l=new Mi({map:t,color:16756321,transparent:!0,blending:2,depthWrite:!1,opacity:.53}),c=new Map,h=[],u={block:Re,part:jn,cylinder:th,timber:ts,windowBay:xr,pitchedRoof:ns,entrance:Eo};function d(p){if(!c.has(p)){const x=new Jt;x.name=p,i.add(x),c.set(p,x)}return c.get(p)}p0(o,n,r,d,u);const f=[];for(const p of Zr.filter(x=>x.regionId==="glade")){const{left:x,right:m,top:g,bottom:y}=p.footprint,v=(x+m)/2,M=(g+y)/2,E=(p.door.x-v)*n,S=(p.door.y-M)*n,_=p.door.x<x||p.door.x>m,b=_?Math.sign(E)*Math.PI/2:S>0?0:Math.PI,R=(_?y-g:m-x)*n,A=(_?m-x:y-g)*n,C=new Jt;C.position.set(v*n,r(v*n,M*n)+.035,M*n),C.rotation.y=b;const L=E*Math.cos(b)-S*Math.sin(b),B={};for(const Z of["oil","bread","timber","vigil"])B[Z]=new Jt;let I;p.id==="lantern-rest-inn"?I=x0(C,o,R,A,L):p.id==="trestlewright-yard"?v0(C,o,R,A,L):p.id==="the-stillroom"?y0(C,o,R,A,L):f0(C,o,R,A,L,p,u,B);const U=A/2,k=E*Math.sin(b)+S*Math.cos(b)-U;g0(C,o,L,U,k);const z=L+(L>0?-1:1)*.68;Re(C,o.iron,z,1.74,U+.15,.17,.12,.38),Re(C,o.brass,z,1.53,U+.26,.25,.44,.24);const K=p.wardId==="market"?B.oil:C;Re(K,o.flame,z,1.55,U+.26,.21,.31,.26),Re(C,o.iron,z,1.55,U+.4,.035,.33,.035),Re(C,o.iron,z,1.78,U+.26,.32,.12,.32);const G=jn(K,new xn(2.4,2.85),l,L,.16,U+.58);if(G.rotation.x=-Math.PI/2,G.castShadow=G.receiveShadow=!1,C.updateMatrix(),I){I.applyMatrix4(C.matrix);for(let Z=0;Z<3;Z++){const ae=new Pr(new Yi({map:t,color:9278091,opacity:.19,transparent:!0,depthWrite:!1}));i.add(ae),f.push({plume:ae,chimney:I,phase:Z/3})}}const H=d(p.wardId);for(const[Z,ae]of Object.entries(B))ae.children.length&&(ae.applyMatrix4(C.matrix),ae.name=p.id+" "+Z,i.add(ae),ae.visible=Z==="oil"||Z==="bread",s(ae,!1),h.push({id:Z,group:ae}));for(const Z of[...C.children])Z.applyMatrix4(C.matrix),H.add(Z)}for(const p of c.values())s(p),a==null||a(p);return(p,x,m,g,y)=>{var v;for(const{id:M,group:E}of h)E.visible=M==="oil"?!(y!=null&&y.oilLow):M==="bread"?!(y!=null&&y.ryeLow):M==="vigil"?!!(y!=null&&y.vigil):!!(y!=null&&y.timberReady);for(const{plume:M,chimney:E,phase:S}of f){const _=x?S:(p*.32+S)%1;M.position.set(E.x+_*.52,E.y+_*1.25,E.z-_*.15),M.scale.setScalar(.34+_*.82),M.material.opacity=.2*Math.sin(Math.PI*_)}return(v=Ug("glade",{x:m,y:g}))==null?void 0:v.name}}function Ao(i){try{const e=i.getExtension("WEBGL_debug_renderer_info"),t=e&&i.getParameter(e.UNMASKED_RENDERER_WEBGL);return/swiftshader|llvmpipe|softpipe|lavapipe|swrast|software rasterizer|microsoft basic render driver/i.test(t||i.getParameter(i.RENDERER)||"")}catch{return!1}}function M0(i){const e=new Map;function t(n){if(!n.isMeshStandardMaterial)return n;if(e.has(n))return e.get(n);const r=new Wr;return ci.prototype.copy.call(r,n),r.color.copy(n.color),r.map=n.map,r.alphaMap=n.alphaMap,r.emissive.copy(n.emissive),r.emissiveIntensity=n.emissiveIntensity,r.emissiveMap=n.emissiveMap,r.fog=n.fog,e.set(n,r),r}i.traverse(n=>{n.isPointLight&&(n.visible=!1),n.isMesh&&(n.material=Array.isArray(n.material)?n.material.map(t):t(n.material))}),e.forEach((n,r)=>r.dispose())}function nh(i,e,t,n,r){for(let s=0;s<t;s++)e[r*t+s]=i[n*t+s]}function b0(i){var c,h;const e=i.count,t=i.instanceMatrix.array.slice(),n=(c=i.instanceColor)==null?void 0:c.array.slice(),r=i.instanceColor?[i.instanceMatrix,i.instanceColor]:[i.instanceMatrix],s=new Int32Array(e),a=new Float64Array(e*4),o=new qe,l=new Cn;i.updateWorldMatrix(!0,!1),i.computeBoundingSphere(),i.instanceMatrix.setUsage(35048),(h=i.instanceColor)==null||h.setUsage(35048);for(let u=0;u<e;u++)s[u]=u,i.getMatrixAt(u,o),o.premultiply(i.matrixWorld),l.copy(i.geometry.boundingSphere).applyMatrix4(o),l.center.toArray(a,u*4),a[u*4+3]=l.radius;return u=>{let d=0,f=!1;for(let p=0;p<e;p++)l.center.fromArray(a,p*4),l.radius=a[p*4+3],u.intersectsSphere(l)&&(s[d]!==p&&(s[d]=p,nh(t,i.instanceMatrix.array,16,p,d),n&&nh(n,i.instanceColor.array,3,p,d),f=!0),d++);if(i.count=d,!!f)for(const p of r)p.clearUpdateRanges(),p.addUpdateRange(0,d*p.itemSize),p.needsUpdate=!0}}function w0(i){const e=i.filter(a=>a.isInstancedMesh&&!Array.isArray(a.material)&&!a.material.transparent).map(b0),t=new qe,n=new qe,r=new Ti;let s=!0;return a=>{if(a.updateMatrixWorld(),t.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),!(!s&&t.equals(n))){n.copy(t),s=!1,r.setFromProjectionMatrix(t,a.coordinateSystem,a.reversedDepth);for(const o of e)o(r)}}}const Le=1.8;function ei(i,e){return .09*Math.sin(i*.31)*Math.cos(e*.32)}function Qt(i,e,t,n,r,s){const a=new kt(e,t);return a.position.set(n,r,s),a.castShadow=a.receiveShadow=!0,i.add(a),a}function ht(i,e,t,n,r,s,a,o){return Qt(i,new Pn(s,a,o),e,t,n,r)}function is(i,e,t,n,r,s,a){ht(i,e,t,r+s/2,n,a,s,a),ht(i,e,t,r+.13,n,a*1.32,.26,a*1.32),ht(i,e,t,r+s-.1,n,a*1.2,.2,a*1.2)}function vr(i,e,t,n){const r=new Ga(e,t,n.length),s=new Pt;return n.forEach(({at:a,size:o,yaw:l=0,pitch:c=0,color:h},u)=>{s.position.fromArray(a),s.scale.fromArray(o),s.rotation.set(c,l,0),s.updateMatrix(),r.setMatrixAt(u,s.matrix),h&&r.setColorAt(u,new Be(h))}),r.castShadow=r.receiveShadow=!0,i.add(r),r}function T0(i,e,t){const n={grass:[],path:[],bridge:[],water:[]},r=[];for(let a=-12;a<yn.height+5;a++)for(let o=-5;o<yn.width+5;o++){const l=Math.max(3,Math.min(5,3+Math.floor(a/7))),c=a>=0&&a<yn.height&&o>=0&&o<yn.width?oo(o,a):o>=l&&o<=l+2?"water":"grass";if(n[c].push([o,a]),c==="water")for(const h of[-1,1])o+h>=l&&o+h<=l+2||r.push({at:[(o+h*.51)*Le,-.66,a*Le],size:[.46,.92,1.12],yaw:o+a})}for(const[a,o]of Object.entries(n)){const l=[],c=[],h=[];for(const[p,x]of o)for(const[m,g]of[[-.5,-.5],[-.5,.5],[.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]]){const y=(p+m)*Le,v=(x+g)*Le,M=a==="water"?-1.14:a==="bridge"?.1:ei(y,v);l.push(y,M,v);const E=a==="water"?5.4:a==="grass"?3.3:2.7;c.push(y/E,v/E);const S=a==="grass"?.86+.08*Math.sin(y*.31+Math.cos(v*.24))+.055*Math.sin(v*.81):1;h.push(S,S,S)}const u=new Tt;u.setAttribute("position",new Ye(l,3)),u.setAttribute("uv",new Ye(c,2)),u.setAttribute("color",new Ye(h,3)),u.computeVertexNormals();const d=a==="water"?e.water:a==="grass"?e.soil:e.path;d.vertexColors=!0;const f=Qt(i,u,d,0,0,0);f.castShadow=!1,a!=="water"&&(t==null||t(f))}const s=vr(i,new er(1,0),e.stone,r);t==null||t(s)}function ih(i,e,t,n,r,s,a,o){for(let h=0;h<10;h++){const u=h*Math.PI/10+.018,d=(h+1)*Math.PI/10-.018,f=new kr;f.moveTo(Math.cos(u)*s,Math.sin(u)*s),f.absarc(0,0,s,u,d,!1),f.lineTo(Math.cos(d)*(s+a),Math.sin(d)*(s+a)),f.absarc(0,0,s+a,d,u,!0),f.closePath(),Qt(i,new ir(f,{depth:o,bevelEnabled:!1,curveSegments:2}),e,t,n,r)}}function rh(i,e,t,n,r,s,a){const[o,l]=t;for(const c of[-1,1]){const h=Math.hypot(n/2,a),u=ht(i,e.slate,o+c*n/4,s+a/2,l,h,.19,r);u.rotation.z=-c*Math.atan2(a,n/2);const d=new kr;d.moveTo(-n/2+.12,0),d.lineTo(0,a-.11),d.lineTo(n/2-.12,0),d.closePath(),Qt(i,new ir(d,{depth:.22,bevelEnabled:!1}),e.masonry,o,s,l+c*(r/2-.17)-.11)}ht(i,e.stone,o,s+a+.07,l,.28,.22,r+.19)}function E0(i,e){const t=5*Le,n=8.9*Le,r=n+2.02;ht(i,e.stone,t,-.43,n,4.95,1.42,5.38),ht(i,e.masonry,t,1.62,n,4.1,3.18,4.02),ht(i,e.stone,t,3.15,n,4.45,.25,4.36),ht(i,e.stone,t,5.89,n,4.48,.25,4.4);for(const l of[-1.82,1.82])for(const c of[-1.78,1.78]){is(i,e.masonry,t+l,n+c,-.02,6.05,.64);for(let h=.62;h<5.7;h+=.71)ht(i,e.stone,t+l,h,n+c,.71,.11,.71)}for(const l of[-1,1]){ht(i,e.masonry,t+l*1.95,4.51,n,.34,2.57,4),ht(i,e.masonry,t,5.43,n+l*1.91,3.9,1.03,.37),ht(i,e.masonry,t,3.47,n+l*1.91,3.9,.45,.37),ih(i,e.stone,t,4.67,n+l*1.9,1.18,.27,.26);for(const c of[-1,1])ht(i,e.masonry,t+c*1.52,4.12,n+l*1.91,.67,1.38,.36)}ht(i,e.hollow,t,1.12,r+.01,1.78,2.04,.14);for(const l of[-1,1]){ht(i,e.timber,t+l*.39,1.07,r+.105,.76,1.9,.14),ht(i,e.iron,t+l*.39,1.34,r+.2,.73,.085,.06),ht(i,e.iron,t+l*.39,.65,r+.2,.73,.085,.06),is(i,e.stone,t+l*1.02,r+.13,.19,1.62,.32);const c=Qt(i,new On(.087,.022,6,12),e.brass,t+l*.17,1.11,r+.249);c.castShadow=!1}ih(i,e.stone,t,1.73,r+.19,.82,.31,.22);for(let l=0;l<3;l++)ht(i,e.path,t,-.02+l*.105,r+.53-l*.13,2.63,.16+l*.1,.86-l*.2);rh(i,e,[t,n],4.79,4.83,6.06,1.77);const s=new Jt;s.position.set(t,5.36,n+1.59),i.add(s);const a=[[0,.02],[.2,.02],[.4,-.2],[.47,-.51],[.61,-.78],[.73,-.86],[.73,-.94],[.61,-.95]].reverse().map(([l,c])=>new se(l,c));Qt(s,new zs(a,32),e.brass,0,0,0),Qt(s,new Un(.115,10,8),e.iron,0,-.95,0),Qt(s,new On(.62,.042,8,28),e.iron,0,-.8,0).rotation.x=Math.PI/2,ht(i,e.timber,t,5.53,n+1.59,3.48,.17,.24);const o=new Ql(12177128,9,5,2);return o.position.set(t-.5,4.81,r+1.2),i.add(o),s}function A0(i,e){const t=5*Le,n=12*Le;for(const r of[-1,1]){const s=n+r*2.74;ht(i,e.masonry,t,-.16,s,6.41,.5,.33),ht(i,e.stone,t,.35,s,6.6,.46,.26),ht(i,e.stone,t,.62,s,6.7,.12,.39);for(let a=-3;a<=3;a++)is(i,e.stone,t+.99*a,s,.02,.87,.3)}}function R0(i,e,t,n){ht(i,e.stone,t,-.45,n,3.8,1.34,3.43),ht(i,e.masonry,t,1.34,n,3.5,2.43,3.08),ht(i,e.timber,t-.52,1.02,n+1.56,.81,1.82,.13),ht(i,e.hollow,t+.77,1.61,n+1.57,.66,.67,.08),ht(i,e.timber,t+.77,1.61,n+1.64,.1,.67,.07),ht(i,e.masonry,t+1.03,3.32,n-.6,.57,2,.63),rh(i,e,[t,n],3.89,3.65,2.62,1.19)}function rs(i,e,t,n,r,s=1.13){is(i,e.stone,n,r,-.07,s,.24);const a=s+.12;ht(i,e.iron,n,a,r,.43,.13,.43),ht(i,e.flame,n,a+.23,r,.23,.36,.23);for(const l of[-.17,.17])for(const c of[-.17,.17])ht(i,e.iron,n+l,a+.22,r+c,.043,.42,.043);Qt(i,new cn(.35,.26,4),e.iron,n,a+.52,r).rotation.y=Math.PI/4;const o=new Pr(new Yi({map:t,color:16753751,opacity:.48,transparent:!0,depthWrite:!1,blending:2}));return o.position.set(n,a+.25,r),o.scale.set(2.15,2.15,1),i.add(o),o.position}function ia(i,e){const t=typeof OffscreenCanvas=="function"?new OffscreenCanvas(1,1):document.createElement("canvas"),n=t.getContext("2d");n.font="24px Georgia, serif",t.width=Math.ceil(n.measureText(i).width)+24,t.height=38,n.font="24px Georgia, serif",n.textAlign="center",n.textBaseline="middle",n.fillStyle="#17211fe8",n.fillRect(0,0,t.width,t.height),n.strokeStyle="#927d50",n.strokeRect(.5,.5,t.width-1,t.height-1),n.fillStyle="#f1dba3",n.fillText(i,t.width/2,t.height/2);const r=new Nr(t);r.colorSpace=Ot;const s=new Pr(new Yi({map:r,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1}));return s.scale.set(e*t.width/t.height,e,1),s.renderOrder=2,s}function C0(i,e,t,n,r,s){const a=[],o=[],l=n?.92:.64;for(const c of h0.filter(h=>h.regionId===yn.id)){const h=new Jt;h.position.set(c.x*Le,0,c.y*Le),rs(h,e,t,0,0,.83);const u=ia(c.title,l);c.id==="camp-lantern"?u.position.set(1.15,1.35,-.24):u.position.set(0,1.8,.92),h.add(u),i.add(h),a.push({note:c,group:h,label:u}),r.push(u)}for(const c of yn.exits){const h=new Jt;h.position.set(c.x*Le,0,c.y*Le);const u=ht(h,e.timber,0,.66,0,.17,1.32,.17),d=ht(h,e.timber,.08,1.25,0,1.15,.35,.13);d.rotation.x=-.32,s==null||s(u),s==null||s(d);const f=ia("Crossing",l);f.position.set(0,1.72,.8),h.add(f),i.add(h),o.push({exit:c,label:f}),r.push(f)}return(c,h)=>{const u=[];for(const{note:d,group:f,label:p}of a){const x=Math.hypot(c-d.x,h-d.y);f.visible=x<=4,p.visible=x<=1.8,p.visible&&u.push(d.title)}for(const{exit:d,label:f}of o)f.visible=Math.hypot(c-d.x,h-d.y)<=4,f.visible&&u.push(d.name);return u}}function P0(){const i=new $a(1,2),e=i.attributes.position;for(let t=0;t<e.count;t++){const n=e.getX(t),r=e.getY(t),s=e.getZ(t),a=1+.12*Math.sin(8*r+4*n)*Math.sin(3*s+6*n)+.087*Math.cos(9*s-5*r);e.setXYZ(t,n*a,r*a,s*a)}return i.computeVertexNormals(),i}function I0(){const i=_r(384),e=[];for(let n=0;n<7;n++){const r=i()*Math.PI*2,s=.34*Math.cos(r),a=.34*Math.sin(r),o=.54+i()*.45;e.push(-a*.24,-.5,s*.24,a*.24,-.5,-s*.24,s,o-.5,a),e.push(-a*.24,-.5,s*.24,s,o-.5,a,a*.24,-.5,-s*.24)}const t=new Tt;return t.setAttribute("position",new Ye(e,3)),t.computeVertexNormals(),t}function L0(i){const e=[],t=_r(108),n=i?7:9;for(let s=0;s<9;s+=i?2:1){const a=.83+s*.36,o=1.22-.109*s;for(let l=0;l<n;l++){const c=l*2*Math.PI/n+s*1.02+t()*.2,h=o*(.78+t()*.35),u=Math.cos(c),d=Math.sin(c),f=h*.32,p=[u*h,a-.22-t()*.1,d*h],x=[0,a+.26,0],m=[u*h*.43-d*f,a-.07,d*h*.43+u*f],g=[u*h*.43+d*f,a-.04,d*h*.43-u*f];if(e.push(...x,...m,...p,...x,...p,...g),!i)for(let y=0;y<4;y++){const v=.25+y*.135,M=h*(.36-y*.044),E=u*h*v,S=d*h*v,_=a+.1-v*.29;for(const b of[-1,1])e.push(E,_,S,E-b*d*M+u*M*.49,_-.14,S+b*u*M+d*M*.49,E+u*M*.64,_-.073,S+d*M*.64)}}}const r=new Tt;return r.setAttribute("position",new Ye(e,3)),r.computeVertexNormals(),r}function D0(i,e,t){const n=_r(6132),r=[],s=[],a=[],o=[],l=[];for(let c=0;c<184;c++){const h=-7+n()*70,u=-18+n()*50,d=Math.round(h/Le),f=Math.round(u/Le),p=d<=0||d>=29||f<1,x=d>=4&&d<=6&&f>=2&&f<=7;if(!p&&!x||h>5&&h<12&&u>7&&u<15)continue;const m=.85+n()*1.27,g=new Be().setHSL(.26+n()*.1,.24+n()*.2,.31+n()*.23);r.push({at:[h,0,u],size:[m,m,m],yaw:n()*6.28,color:g}),s.push({at:[h,m*1.85,u],size:[m,m,m],yaw:0})}for(let c=0;c<115;c++){const h=-6+n()*70,u=-18+n()*43;if(h>2&&h<55&&u>-1)continue;const d=1+n()*(u<0?6.7:3.1);a.push({at:[h,d*.29-.4,u],size:[1.3+n()*4,d,1.1+n()*3],yaw:n()*6.28,pitch:(n()-.5)*.45,color:new Be().setScalar(.63+n()*.37)})}for(let c=0;c<560;c++){const h=-2+n()*60,u=-4+n()*44;if(oo(Math.round(h/Le),Math.round(u/Le))!=="grass")continue;const f=.09+n()*.26,p=new Be().setHSL(.18+n()*.13,.27,.28+n()*.25);l.push({at:[h,ei(h,u)+f/2,u],size:[.18+n()*.37,f,.28],yaw:n()*6.28,pitch:.15,color:p}),c%4===0&&o.push({at:[h+.14,ei(h,u)+.04,u+.09],size:[.1+n()*.32,.07+n()*.14,.12+n()*.32],yaw:n()*6.28,color:new Be().setScalar(.72+n()*.28)})}vr(i,P0(),e.stone,a),vr(i,new er(1,0),e.stone,o),vr(i,new In(.038,.13,3.7,6),e.bark,s),vr(i,L0(t),e.foliage,r),vr(i,I0(),e.foliage,l).castShadow=!1}function N0(i,e,t,n,r,s){const a=yn.shrine.x*Le,o=yn.shrine.y*Le,l=e.path.clone();l.vertexColors=!1;const c=Qt(i,new In(1.73,1.96,.31,12),l,a,.1,o);r==null||r(c),Qt(i,new Vr(.63),e.crystal,a,1.31,o).scale.set(.55,1.1,.55),s(()=>{for(const p of[-1,1])is(i,e.masonry,a+p*1.45,o,0,1.92,.28)});for(const p of yn.crystals){const x=Qt(i,new Vr(.36),e.crystal,p.x*Le,.41,p.y*Le);x.scale.set(.7,1.3,.7),n.set(p.id,x)}const u=yn.spawn.x*Le+1.1,d=yn.spawn.y*Le+1.23;for(let p=0;p<8;p++){const x=p*Math.PI/4;Qt(i,new er(.17,0),e.stone,u+.46*Math.cos(x),.11,d+.46*Math.sin(x))}Qt(i,new cn(.27,.64,7),e.flame,u,.38,d);const f=new Pr(new Yi({map:t,color:16752734,opacity:.58,transparent:!0,depthWrite:!1,blending:2}));return f.position.set(u,.43,d),f.scale.setScalar(2.9),i.add(f),f.position}function F0(i,e){const t=new Zn({side:1,depthWrite:!1,vertexShader:"varying vec3 ray; void main(){ ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:["varying vec3 ray;","void main(){","vec3 d = normalize(ray);","float h=clamp(d.y,0.,1.);","vec3 c=mix(vec3(.095,.137,.188),vec3(.023,.042,.081),pow(h,.52));","float moon=max(dot(d, normalize(vec3(-.36,.34,-1.))),0.);","c+=vec3(.12,.17,.23)*pow(moon,45.)+vec3(.57,.64,.72)*smoothstep(.9994,.9997,moon);","gl_FragColor=vec4(c,1.);","#include <colorspace_fragment>","}"].join(`
`)}),n=new kt(new Un(155,28,14),t);e&&(n.renderOrder=1/0),n.position.set(14,0,11),i.add(n)}function U0(i){const e=new Zn({transparent:!0,depthWrite:!1,side:2,uniforms:{flow:{value:0}},vertexShader:"varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:["varying vec2 v; uniform float flow;","float fog(vec2 p){","return .48 + .21*sin(p.x*8.+cos(p.y*13.))+ .17*sin(p.y*26.-cos(p.x*17.)) + .09*cos(p.y*55.+p.x*19.);","}","void main(){","float edge=smoothstep(0.,.2,v.x)*(1.-smoothstep(.8,1.,v.x))*smoothstep(0.,.13,v.y)*(1.-smoothstep(.85,1.,v.y));","float w=fog(vec2(v.x+flow*.018,v.y-flow*.032));","gl_FragColor=vec4(.34,.45,.56,edge*smoothstep(.32,.94,w)*.31);","#include <colorspace_fragment>","}"].join(`
`)});for(const[t,n,r,s,a]of[[7.3,-.42,3.8,10.6,31],[10.3,-.18,29.3,8.7,22]]){const o=new kt(new xn(s,a),e);o.rotation.x=-Math.PI/2,o.position.set(t,n,r),i.add(o)}return e.uniforms.flow}function Ro(i,e=!0){const t=new Map;for(const n of[...i.children]){if(!n.isMesh)continue;const r=t.get(n.material)||[];r.push(n),t.set(n.material,r)}for(const[n,r]of t){if(r.length<2)continue;const s=r.some(l=>l.geometry.index),a=r.map(l=>{l.updateMatrix();const c=l.geometry.clone();return s&&!c.index&&c.setIndex(Array.from({length:c.attributes.position.count},(h,u)=>u)),c.applyMatrix4(l.matrix)}),o=Kr(a);if(a.forEach(l=>l.dispose()),!!o){Qt(i,o,n,0,0,0).castShadow=e;for(const l of r)l.geometry.dispose(),l.removeFromParent()}}}function O0(i,e,t=!1,{collectStaticScenery:n=!1}={}){const r=n?new Set:null,s=r&&function q(ie,xe){if(ie!==xe){(ie.isMesh||ie.isSprite)&&r.add(ie);for(const ue of ie.children)q(ue,xe)}};function a(q){const ie=i.children.length,xe=q();if(s)for(let ue=ie;ue<i.children.length;ue++)s(i.children[ue]);return xe}const o=l0(),l=c0();i.background=new Be(1845560),i.fog=new Ma(1779767,.032),a(()=>F0(i,t));const c=new ad(10664413,6708304,1.58);i.add(c);const h=new cd(12505075,2.45);h.position.set(-8,26,-14),h.target.position.set(21,0,17),h.castShadow=!t;const u=37;Object.assign(h.shadow.camera,{left:-u,right:u,top:u,bottom:-u,near:1,far:85}),h.shadow.mapSize.setScalar(e?1024:2048),h.shadow.radius=2.6,h.shadow.normalBias=.075,h.shadow.bias=-15e-5,i.add(h,h.target),T0(i,o,s),a(()=>u0(i,Le,ei));const d=U0(i);a(()=>D0(i,o,t));const f=t?w0(i.children):()=>{},p=new Jt,x=new Jt,m=new Jt;i.add(p,x,m),A0(p,o);const g=E0(x,o);R0(m,o,5.5*Le,15.5*Le);const y=[x,m].map(q=>new qn().setFromObject(q).expandByScalar(.12));[p,x,m].forEach(q=>Ro(q)),s==null||s(p),s==null||s(x,g),s==null||s(m);const v=S0(i,o,l,Le,ei,Ro,s),M=[],E=C0(i,o,l,e,M,s),S=new Map;let _;const b=a(()=>[rs(i,o,l,7.1*Le,10.25*Le),rs(i,o,l,7.12*Le,13.72*Le),rs(i,o,l,4.15*Le,8.9*Le,1.56),rs(i,o,l,7.05*Le,15.12*Le)]);b.push(N0(i,o,l,S,s,a));const R=b.map(q=>{const ie=new Ql(16754785,12,7,2);return ie.position.copy(q),i.add(ie),ie}),A=Qt(i,new Gs(.88,1,64),new Mi({color:10533343,opacity:0,transparent:!0,depthWrite:!1,side:2}),g.position.x,.16,g.position.z);A.rotation.x=-Math.PI/2,A.castShadow=!1,A.visible=!1;const C=new D(g.position.x,.16,g.position.z),L=new Ua,B=new D,I=c.color.clone(),U=new Be(14078403),k=c.groundColor.clone(),z=new Be(8746591),K=h.color.clone(),G=new Be(16770239),H=i.fog.color.clone(),Z=new Be(5858399);t&&M0(i);const ae=t?o.water.map:o.water.bumpMap;let Ee=-1;return{glow:l,trailLabels:M,prepareView:f,staticScenery:r,clipCamera(q,ie){L.origin.copy(q);const xe=L.direction.subVectors(ie,q).length();L.direction.divideScalar(xe);let ue=xe;for(const pe of y)L.intersectBox(pe,B)&&(ue=Math.min(ue,B.distanceTo(q)-.2));ue<xe&&L.at(Math.max(.6,ue),ie)},update(q,ie,xe,ue,pe,Ne,gt,Ue){if(Number.isFinite(gt)){const le=(gt%lr/lr-.48)*Math.PI*2,re=wn.smoothstep(Math.cos(le),-.42,.72);Math.abs(re-Ee)>.005&&(c.color.lerpColors(I,U,re),c.groundColor.lerpColors(k,z,re),h.color.lerpColors(K,G,re),i.fog.color.lerpColors(H,Z,re),c.intensity=1.58+.32*re,Ee=re)}if(ue!==_){for(const[le,re]of S)re.visible=!(ue!=null&&ue.includes(le));_=ue}d.value=q,ae.offset.set(.016*q,.009*q),R.forEach((le,re)=>{le.intensity=12+.8*Math.sin(q*3.9+re*1.73)});const Ve=ie>=0&&ie<3;g.rotation.z=Ve&&!xe?Math.sin(ie*11)*.2*Math.exp(-ie*1.2):0,A.visible=Ve&&!xe,A.visible&&(A.position.copy(C),A.scale.setScalar(.8+5*ie),A.material.opacity=.37*Math.exp(-ie*1.1));const Ze=E(pe,Ne),te=v(q,xe,pe,Ne,Ue);return te&&Ze.push(te),Ze}}}const Co=(i,e={})=>new hi({color:i,roughness:.83,...e}),sh=(i,e={})=>e.metalness?Co(i,e):new Wr({color:i,...e}),Po=i=>new Mi({color:i,side:2});function jt(i,e,t,n,r,s){const a=new kt(e,t);return a.position.set(n,r,s),a.receiveShadow=!0,i.add(a),a}function Ci(i,e,t,n,r,s,a,o){return jt(i,new Pn(s,a,o),e,t,n,r)}function mi(i,e,t,n,r,s,a,o,l=12,c=8){const h=jt(i,new Un(1,l,c),e,t,n,r);return h.scale.set(s,a,o),h}function ah(i,e,t,n,r,s,a,o){const l=Math.max(s,a,o)<=.08?4:6;return mi(i,e,t,n,r,s,a,o,8,l)}function oh(i,e,t,n,r,s,a,o){return mi(i,e,t,n,r,s,a,o,8,5)}function un(i,e,t,n){const r=new Jt;return r.position.set(e,t,n),i.add(r),r}function Io(i,e,t,n,r,s,a){const o=new kr;return t.forEach(([l,c],h)=>h?o.lineTo(l,c):o.moveTo(l,c)),o.closePath(),jt(i,new ir(o,{depth:n,bevelEnabled:!0,bevelSize:.014,bevelThickness:.01,bevelSegments:1,steps:1}),e,r,s,a)}function ti(i,e,t,n,r,s,a,o,l=8){return jt(i,new In(t,n,r,l),e,s,a,o)}function k0(i,e,t,n,r,s){if(e==="arcane"||e==="radiance"||e==="runes"||e==="embers"||e==="notes"){ti(i,r,.027,.033,1.13,0,.21,.04);const a=jt(i,new Vr(.105),s,0,.86,.04);a.scale.y=1.48;const o=jt(i,new On(.122,.023,5,14),n,0,.79,.04);o.rotation.x=.36}else if(e==="arrow"){const a=[new D(0,-.48,.04),new D(.18,-.25,.04),new D(.23,0,.04),new D(.18,.25,.04),new D(0,.48,.04)];jt(i,new Qa(new Rl(a),13,.028,6,!1),r,0,0,0),ti(i,n,.007,.007,.96,0,0,.04,4),Ci(i,n,.19,0,.04,.082,.13,.055)}else if(e!=="palm"){const a=un(i,0,-.06,.05);a.rotation.x=-1.08,Io(a,t,[[-.071,.12],[.064,.12],[.053,.84],[0,1.03],[-.048,.84]],.026,0,0,0),Ci(a,n,0,.126,.02,.25,.047,.084),ti(a,r,.035,.035,.19,0,.017,.02),mi(a,n,0,-.085,.02,.045,.04,.04,8)}}function B0(i,e,t){var R,A;const n=t?sh:Co,r=t?ah:mi,s=t?oh:mi,a=jc[e.heroClass]||jc.ranger,o=o0(e.appearance,a.color),l=e.heroClass==="knight"||e.heroClass==="death-knight"||e.heroClass==="cleric",c=e.heroClass==="death-knight",h=n(o.skin),u=n(o.hair),d=new Be(o.outfit).lerp(new Be(5262662),.43),f=n(d,{side:2}),p=n(3157041),x=n(o.accent,{metalness:.33,roughness:.48}),m=n(c?3753299:l?9609125:6971990,{metalness:.42,roughness:.48}),g=n(a.color,{emissive:a.color,emissiveIntensity:.9}),y=un(i,0,0,0),v=un(y,0,0,0);v.scale.set(o.widthScale,o.heightScale,o.widthScale),s(v,p,0,.91,0,.204,.176,.131),mi(v,f,0,1.22,-.01,.244,.33,.145),Io(v,(R=e.wornStyle)!=null&&R.armor?x:m,[[-.215,.17],[-.13,.24],[0,.17],[.13,.24],[.215,.17],[.188,-.1],[0,-.22],[-.188,-.1]],.039,0,1.25,.107);for(const C of[-1,1]){const L=Ci(v,p,C*.08,1.22,.163,.041,.39,.031);L.rotation.z=C*.31}s(v,p,0,.994,0,.226,.062,.153),Ci(v,x,0,1,.153,.103,.072,.036),r(v,h,0,1.55,.006,.066,.098,.065,10),s(v,h,0,1.689,.015,.111,.148,.101),r(v,h,0,1.684,.104,.031,.053,.036,8);for(const C of[-1,1])r(v,h,C*.107,1.666,.015,.029,.051,.025,8),r(v,c?g:p,C*.039,1.718,.102,.026,.012,.012,8);if(l){s(v,m,0,1.766,-.006,.128,.124,.114),Ci(v,m,0,1.71,.107,.234,.052,.035),Ci(v,x,0,1.76,.109,.026,.109,.026);for(const C of[-1,1])Ci(v,m,C*.098,1.65,.075,.035,.151,.109),c&&(jt(v,new cn(.046,.29,6),m,C*.111,1.915,-.023).rotation.z=-C*.34)}else o.hairStyle!=="shaved"&&(s(v,u,0,1.765,-.021,.123,.094,.11),(o.hairStyle==="braid"||o.hairStyle==="long")&&s(v,u,0,1.556,-.086,o.hairStyle==="braid"?.036:.091,.22,.044));const M=un(v,0,1.483,-.102),E=new xn(.47,.83,8,8),S=E.attributes.position;for(let C=0;C<S.count;C++){const L=S.getX(C),B=S.getY(C)-.42;S.setXYZ(C,L*(1-B*.24),B,-.08+B*.19+.031*Math.cos(L*42))}E.computeVertexNormals(),jt(M,E,f,0,0,0);for(const C of[-1,1])r(v,x,C*.148,1.481,.127,.034,.035,.025,8);const _=[],b=[];for(const C of[-1,1]){const L=un(v,C*.253,1.436,.007);L.rotation.z=C*.1,r(L,m,0,-.041,0,.113,l?.121:.086,.108),r(L,x,0,-.065,.067,.067,.064,.038),ti(L,f,.063,.055,.238,0,-.163,0);const B=un(L,0,-.275,0);r(B,m,0,-.076,.008,.072,.112,.073);const I=un(B,0,-.177,.018);r(I,l?p:h,0,0,0,.056,.074,.047,8),C===1&&k0(I,a.attackStyle,m,(A=e.wornStyle)!=null&&A.weapon?g:x,p,g),C===-1&&l&&(Io(B,m,[[-.154,.14],[0,.185],[.154,.14],[.129,-.087],[0,-.212],[-.129,-.087]],.044,-.035,-.042,.104),r(B,x,-.035,-.041,.18,.051,.05,.032,10)),_.push({arm:L,forearm:B});const U=un(v,C*.107,.909,0);ti(U,f,.098,.079,.428,0,-.196,0),r(U,m,0,-.338,.052,.083,.102,.057);const k=un(U,0,-.414,0);ti(k,p,.082,.06,.385,0,-.172,0),r(k,m,0,-.153,.052,.065,.162,.044),r(k,p,0,-.379,.066,.088,.075,.16),b.push({leg:U,knee:k})}return{root:y,body:v,height:1.95,pose(C,L,B){const I=C*13.8,U=L?.48:.012,k=Math.sin(Math.min(1,B)*Math.PI);v.position.y=L?.044*Math.abs(Math.sin(I)):.012*Math.sin(C*3.4),v.rotation.z=L?.055*Math.sin(I):0,v.rotation.y=-.38*k,M.rotation.x=(L?.2:.075)+.044*Math.sin(C*5),b.forEach(({leg:z,knee:K},G)=>{const H=Math.sin(I+Math.PI*G)*U;z.rotation.x=H,K.rotation.x=Math.max(0,-H)*.79}),_.forEach(({arm:z,forearm:K},G)=>{z.rotation.x=-.09-Math.sin(I+Math.PI*G)*U*.68-(G===1?1.36*k:.22*k),z.rotation.z=(G?1:-1)*.13+(G===1?.71*k:0),K.rotation.x=-.32-(G===1?.8*k:.19)})}}}function z0(i,e){const t=e?oh:mi,n=e?sh:Co,r=e?ah:mi,s=n(5458242),a=n(11051153),o=n(3289410),l=n(13734333,{emissive:12211601,emissiveIntensity:2.5}),c=un(i,0,0,0),h=un(c,0,0,0),u=[];t(h,s,0,.81,-.04,.39,.36,.24,8).rotation.x=-.25,t(h,o,0,1.103,-.087,.231,.48,.217,8).rotation.x=-.28;for(const d of[-1,1]){const f=ti(h,s,.106,.064,.63,d*.213,.319,-.026,6);f.rotation.z=d*.28,t(h,s,d*.303,.098,.06,.17,.08,.182,8);const p=un(h,d*.321,1.046,.009);ti(p,s,.139,.072,.52,0,-.213,0,7).rotation.z=d*.36;const x=un(p,d*.119,-.453,.035);for(let g=0;g<3;g++){const y=jt(x,new cn(.05,.31,5),a,(g-1)*.087,-.09,.02);y.rotation.x=2.8}u.push(p);const m=jt(h,new cn(.084,.47,5),a,d*.167,1.676,.013);m.rotation.z=-d*.51,r(h,l,d*.077,1.37,.196,.042,.025,.023,8);for(let g=0;g<4;g++){const y=ti(h,a,.034,.019,.176,d*.14,.961-g*.105,.174);y.rotation.z=d*(1.26-g*.12)}}return t(h,a,0,1.406,.11,.176,.223,.094,10),r(h,o,0,1.28,.192,.1,.069,.03,8),{root:c,body:h,height:1.78,pose(d,f,p){h.position.y=.035*Math.sin(d*4.5),h.rotation.x=.14+.085*Math.sin(d*2.6)+.24*Math.sin(p*Math.PI),u.forEach((x,m)=>{x.rotation.x=.22+.12*Math.sin(d*(f?9:3)+m)-.74*Math.sin(p*Math.PI)})}}}function G0(i,e){const t=un(i,0,e+.25,0),n=jt(t,new xn(.72,.09),Po(1840673),0,0,0),r=jt(t,new xn(.68,.052),Po(12082806),0,0,.004);return n.renderOrder=r.renderOrder=2,{marker:t,value:r}}function Pi(i,e,t=new D){const n=i*Le,r=e*Le;return t.set(n,Wc("glade",Math.round(i),Math.round(e))==="bridge"?.105:ei(n,r),r)}function H0(i){var e,t;return JSON.stringify([i.name,i.heroClass,i.appearance,(e=i.wornStyle)==null?void 0:e.armor,(t=i.wornStyle)==null?void 0:t.weapon])}function V0(i,e=!1){const t=new Map,n=new Set,r=new D(0,1,0),s=new vi,a=new D;let o;function l(u,d){d.root.removeFromParent(),To(d.root,!0),t.delete(u)}function c(u,d){if(u===o)return;o=u,n.clear();function f(p,x){const m=p.motionX??p.x,g=p.motionY??p.y,y=x?"thornling":H0(p);let v=t.get(p.id);if(v&&v.key!==y&&(l(p.id,v),v=null),!v){const S=x?z0(i,e):B0(i,p,e);S.body.traverse(b=>{b.isGroup&&Ro(b,!1)});const _=jt(S.root,new Va(x?.48:.31,22),new Mi({color:988192,transparent:!0,opacity:.43,depthWrite:!1}),0,.018,0);if(_.rotation.x=-Math.PI/2,p.id===d){const b=jt(S.root,new Gs(.355,.376,28),Po(12168326),0,.023,0);b.rotation.x=-Math.PI/2}else if(!x&&p.name){const b=ia(p.name+(p.heroClass==="death-knight"?" · ???":""),.58);b.position.y=S.height+.38,b.center.y=0,S.root.add(b)}v={...S,foe:x,key:y,target:new D,heading:-2.2,moving:!1,startedAttack:-1e3,effectId:null,health:x?G0(S.root,S.height):null},Pi(m,g,v.root.position),t.set(p.id,v)}v.data=p;const M=m*Le-v.target.x,E=g*Le-v.target.z;if(p.id!==d&&v.target.lengthSq()&&Math.hypot(M,E)>.01&&(v.heading=Math.atan2(M,E)),Pi(m,g,v.target),v.health){const S=wn.clamp(p.hp/42,.018,1);v.health.value.scale.x=S,v.health.value.position.x=-.34*(1-S)}n.add(p.id)}for(const p of[...(u==null?void 0:u.players)||[],...(u==null?void 0:u.visitors)||[]])(!p.hidden||p.id===d)&&(!p.regionId||p.regionId==="glade")&&f(p,!1);for(const p of(u==null?void 0:u.enemies)||[])p.hp>0&&f(p,!0);for(const[p,x]of t)n.has(p)||l(p,x)}function h(u,d,f,p,x,m,g,y){c(u,d);for(const v of(u==null?void 0:u.effects)||[]){const M=t.get(v.actorId),E=m-v.at;if(!M||E<-90||E>450||M.effectId===v.id)continue;M.effectId=v.id,M.startedAttack=f-Math.max(0,E)/1e3;const S=v.x*Le-M.root.position.x,_=v.y*Le-M.root.position.z;Math.hypot(S,_)>.2&&(M.heading=Math.atan2(S,_))}for(const v of t.values()){const M=v.data.id===d,E=M&&g,S=E?Pi(g.x,g.y,a):v.target,_=v.root.position.distanceTo(S),b=x?1:wn.clamp((f-v.startedAttack)/.44,0,1);if(M&&b>=1){const R=(y?y.x*Le:S.x)-v.root.position.x,A=(y?y.y*Le:S.z)-v.root.position.z;Math.hypot(R,A)>.009&&(v.heading=Math.atan2(R,A))}v.moving=_>.009&&_<Le*4,E||x||_>Le*4||_<.013?v.root.position.copy(S):v.root.position.lerp(S,1-Math.exp(-p*15)),v.data.hp<=0?(v.body.rotation.z=-Math.PI/2,v.body.position.y=.28):v.pose(x?0:f,v.moving&&!x,b),s.setFromAxisAngle(r,v.heading),x?v.root.quaternion.copy(s):v.root.quaternion.slerp(s,1-Math.exp(-p*19))}}return{update:h,faceHealthBars(u){var d;for(const f of t.values())(d=f.health)==null||d.marker.quaternion.copy(f.root.quaternion).invert().multiply(u)},get count(){return t.size},player:u=>t.get(u),enemyAt(u,d){const f=new D,p=new Cn(f,d),x=new D;let m=1/0,g;for(const y of t.values()){if(!y.foe||(p.center.copy(y.root.position).y+=.81,!u.intersectSphere(p,x)))continue;const v=u.origin.distanceTo(x);v<m&&(m=v,g=y.data)}return g}}}function W0(i,e){const t=[];for(let s=0;s<8;s++){const a=new Pr(new Yi({map:e,transparent:!0,depthWrite:!1,blending:2})),o=jt(i,new On(.7,.032,6,26,Math.PI*1.38),new Mi({transparent:!0,depthWrite:!1,blending:2}),0,0,0);i.add(a),t.push({flash:a,arc:o})}const n=new D,r=new D;return(s,a,o)=>{if(t.forEach(({flash:c,arc:h})=>{c.visible=h.visible=!1}),o)return;let l=0;for(const c of s||[]){const h=(a-c.at)/1e3;if(l>=t.length||h<-.09||h>.68)continue;const{flash:u,arc:d}=t[l++],f=Math.max(0,1-Math.max(0,h)/.68);Pi(c.x,c.y,r),Pi(c.originX??c.x,c.originY??c.y,n);const p=n.distanceToSquared(r)>1&&c.attackStyle!=="blade"&&c.attackStyle!=="palm";u.visible=d.visible=!0,u.position.copy(n).lerp(r,wn.clamp(p?h*5:1,0,1)),u.position.y+=p?1.1:.74,u.scale.setScalar(p?1+.9*f:1.15+.7*f),u.material.color.set(c.color||14394482),u.material.opacity=.78*f,d.position.copy(r).y+=c.type==="area"||c.type==="ward"?.06:.71,d.rotation.set(c.type==="strike"?-Math.PI/4:-Math.PI/2,0,h*6),d.scale.setScalar((c.radius||1)*(.64+h*1.85)),d.material.color.copy(u.material.color),d.material.opacity=.92*f}}}function X0(){const i=new D,e=new D;return(t,n,r)=>{if(t.getWorldPosition(i).applyMatrix4(n.matrixWorldInverse),i.z>=-n.near)return!1;t.getWorldScale(e);const s=n.projectionMatrix.elements,a=s[3]*i.x+s[7]*i.y+s[11]*i.z+s[15],o=e.x*s[0]/a,l=e.y*s[5]/a;return i.applyMatrix4(n.projectionMatrix),r.min.set(i.x-t.center.x*o,i.y-t.center.y*l),r.max.set(r.min.x+o,r.min.y+l),!0}}function q0(i,e,t,n){const r=new Jt;i.add(r);const s=new Jt;r.add(s);const a=e.color,o="#514136",l="#566166",c="#c5b79c",h=e.id==="glade-carter",u=e.id==="glade-lamplighter",d=e.task==="tools"?"#9e735a":e.task==="basket"?"#91684e":"#bd9072",f=[],p=[],x=[];function m(C,L,B,I,U,k,z,K,G=0){const H=C.index?C.toNonIndexed():C;H!==C&&C.dispose(),H.deleteAttribute("uv"),H.scale(k,z,K),H.rotateZ(G),H.translate(B,I,U);const Z=new Be(L),ae=H.getAttribute("position").count,Ee=new Float32Array(ae*3);for(let q=0;q<ae;q++)Z.toArray(Ee,q*3);H.setAttribute("color",new nn(Ee,3)),f.push(H)}const g=(...C)=>m(new Un(1,n?8:10,n?5:7),...C),y=(...C)=>m(new Pn(1,1,1),...C),v=(C,L,B,I,U,k,z,K=1)=>m(new In(U,k,z,n?7:10),C,L,B,I,1,1,K);function M(C=0,L=0,B=0){const I=Kr(f);for(const G of f)G.dispose();f.length=0,I.translate(C,L,B);const U=I.attributes.position.count,k=new Uint16Array(U*4),z=new Float32Array(U*4);for(let G=0;G<U;G++)k[4*G]=p.length,z[4*G]=1;I.setAttribute("skinIndex",new nn(k,4)),I.setAttribute("skinWeight",new nn(z,4));const K=new _l;return K.position.set(C,L,B),p.push(K),x.push(I),K}v(a,0,.96,0,.19,.26,.66,.76),g(a,0,1.25,0,.25,.25,.16),v(o,0,1.02,0,.218,.227,.07,.8),g(d,0,1.56,.025,.127,.171,.118),g(d,0,1.55,.133,.035,.038,.045),h?(y("#6c5541",-.09,1.18,.15,.055,.47,.04,-.49),g("#77745a",0,1.68,-.01,.166,.093,.155),y("#686249",0,1.65,.11,.29,.025,.11)):u?(v("#514b48",0,1.79,-.02,.063,.14,.19,.95),v("#726251",0,1.68,0,.145,.19,.041,.94),v("#8e795d",0,1.39,0,.13,.233,.16,.87)):e.task==="tools"?(y("#786048",0,1.06,.141,.3,.51,.047),g("#4c5652",0,1.69,-.002,.147,.111,.137),v("#687470",0,1.65,.002,.15,.143,.052)):e.task==="basket"?(g("#a09b78",0,1.68,-.019,.144,.118,.135),g("#483c32",-.103,1.49,-.068,.046,.12,.048),v(c,0,1.392,0,.118,.228,.105,.83)):(y(c,0,1.02,.139,.29,.45,.041),g("#686054",0,1.695,-.025,.137,.094,.121),g("#8b8171",0,1.65,-.126,.076,.076,.069),v("#b3a58b",0,1.392,0,.12,.204,.084,.77)),M();const E=[],S=[];for(const C of[-1,1]){if(v(a,0,-.108,0,.092,.082,.27),v(c,0,-.265,.023,.077,.053,.13),g(d,0,-.354,.043,.056,.069,.052),C===1)if(h)v("#875f42",0,-.48,.075,.098,.082,.181,.95),v("#b6a071",0,-.388,.075,.105,.098,.035);else if(e.task==="tools")y("#8e7252",0,-.34,.125,.042,.046,.27),y(l,0,-.33,.277,.18,.082,.075);else if(e.task==="basket"){v("#967450",0,-.54,.088,.155,.105,.19,.8);const L=new On(.103,.015,4,12,Math.PI);m(L,"#ba9468",0,-.432,.088,1,.91,1);for(const B of[-.065,0,.065])g("#698561",B,-.425,.09,.046,.08,.042,B*4)}else y(l,0,-.436,.07,.032,.12,.03),v("#dba759",0,-.554,.07,.09,.077,.137),v(l,0,-.462,.07,.034,.11,.065),v(l,0,-.642,.07,.093,.075,.039);E.push(M(C*.238,1.338,0)),v("#474941",0,-.132,0,.093,.072,.295),v(o,0,-.397,0,.087,.063,.264),g("#3c3733",0,-.536,.055,.084,.064,.139),S.push(M(C*.103,.592,0))}let _;if(e.loadKind){if(e.loadKind==="flour")g("#b7a07d",0,0,0,.26,.28,.19),v("#9c8565",0,.23,0,.062,.12,.11),v("#745b45",0,.24,0,.074,.077,.027);else if(e.loadKind==="oil")y("#68756d",0,0,0,.21,.29,.15),y("#c09954",0,.12,0,.24,.035,.18),y("#ad9160",.045,.17,0,.06,.062,.06);else{for(const C of[-.056,.048])y("#ae8051",0,C,0,.83,.082,.16,.04);for(const C of[-.21,.21])y("#665542",C,0,0,.034,.21,.18)}_=M(-.14,.98,.23)}const b=Kr(x);for(const C of x)C.dispose();const R=new vu(b,t);R.receiveShadow=!0,R.add(...p),R.bind(new za(p)),R.boundingSphere=new Cn(new D(0,.95,0),1.28),s.add(R);const A=ia(e.name,.48);return A.position.y=2.02,A.center.y=0,A.visible=!1,r.add(A),{root:r,body:s,label:A,arms:E,legs:S,loadBone:_}}function Y0(i,e=!1){const t=new Map,n=e?new Wr({vertexColors:!0}):new hi({vertexColors:!0,roughness:.92}),r=X0(),s=new ec,a=new ec,o=new Ti,l=new qe,c=new Cn(new D,1.45);return function(u,d,f,p,x,m,g,y){const v={regionId:"glade",x:p,y:x},M=i0("glade",u,null,{position:v,conditions:y});o.setFromProjectionMatrix(l.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse),m.coordinateSystem,m.reversedDepth);for(const R of t.values())R.root.visible=!1;let E=null,S=1/0;for(const R of M){if(Pi(R.x,R.y,c.center),c.center.y+=1,!o.intersectsSphere(c))continue;let A=t.get(R.id);A||(A=q0(i,R,n,e),t.set(R.id,A));const{root:C,body:L,label:B,arms:I,legs:U,loadBone:k}=A;k&&k.scale.setScalar(R.carrying?1:0),C.visible=!0,B.visible=!1,Pi(R.x,R.y,C.position);const z=p-R.x,K=x-R.y,G=Math.hypot(z,K);G<S&&r0(v,R)&&(S=G,E=R);const H=R.moving&&!f?Math.sin(d*9.2)*.48:0,Z=R.posture==="work",ae=R.posture==="sit"||R.posture==="rest",Ee=Z&&!f?Math.sin(d*(R.task==="tools"?3:1.25))*.19:0;C.rotation.y=R.moving?Math.PI/2-R.heading:G<2&&!Z&&!ae?Math.atan2(z,K):R.task==="tools"?-.62:.48,L.position.y=ae?-.27:.035*Math.abs(H),L.rotation.x=Z?.09:ae?-.05:0,I[0].rotation.x=R.carrying?-.76:-.11+H,I[1].rotation.x=(Z?-.68:-.21)-H-Ee,U[0].rotation.x=ae?-.93:-H,U[1].rotation.x=ae?-.88:H}const _=E&&t.get(E.id).label;_&&(_.visible=!0);const b=_&&r(_,m,s);for(const R of g){if(R.center.y=.5,!b||!R.visible||!r(R,m,a)||!a.intersectsBox(s))continue;const A=a.max.y-a.min.y,C=A*.2,L=s.max.y+C-a.min.y,B=a.max.y+L<=1?L:s.min.y-C-a.max.y;R.center.y-=B/A}return E}}function K0(i){const e=[];function t(s,a,o,l,c,h=[0,0,0]){const u=s.toNonIndexed();u!==s&&s.dispose(),u.deleteAttribute("uv"),u.applyMatrix4(new qe().makeRotationFromEuler(new En(...h))),u.translate(o,l,c);const d=new Be(a),f=new Float32Array(u.attributes.position.count*3);for(let p=0;p<f.length;p+=3)d.toArray(f,p);u.setAttribute("color",new nn(f,3)),e.push(u)}const n=(s,a,o,l,c,h,u,d)=>t(new Pn(c,h,u),s,a,o,l,d);if(i==="cart"){n("#916f46",0,.43,0,.87,.13,.96);for(const s of[-1,1]){n("#745538",s*.44,.58,0,.07,.25,.97),n("#ad8656",s*.34,.49,-.76,.065,.07,1.08,[-.15,0,0]),t(new On(.32,.033,5,12),"#514537",s*.53,.32,0,[0,Math.PI/2,0]);for(let a=0;a<3;a++)n("#a3825e",s*.53,.32,0,.055,.57,.04,[a*Math.PI/3,0,0])}n("#73573d",0,.55,.46,.89,.19,.06)}else if(i==="timber"){for(const[s,a]of[[-.075,.07],[.055,.07],[-.01,.17]])t(new In(.071,.076,.49,7),"#bd8b59",s,a,0,[Math.PI/2,0,0]);for(const s of[-.15,.15])n("#6f6251",0,.135,s,.26,.025,.032)}else if(i==="oil"){t(new In(.15,.14,.28,9),"#785c40",0,.14,0);for(const s of[.06,.22])t(new In(.151,.151,.025,9),"#434949",0,s,0)}else t(new Un(1,7,5).scale(.17,.15,.22),"#c0a16e",0,.13,0),t(new cn(.07,.08,6),"#887453",0,.3,0);const r=Kr(e);for(const s of e)s.dispose();return r}function Z0(i,e,t){const n=new Map,r=new Pt,s=new D;let a;function o(l,c,h,u,d,f,p){let x=n.get(l);if(!x||x.instanceMatrix.count<p){const m=(x==null?void 0:x.geometry)??K0(l);x&&(i.remove(x),x.dispose()),a??(a=new Wr({vertexColors:!0})),x=new Ga(m,a,p),x.name="Freight "+l,x.instanceMatrix.setUsage(35048),x.count=0,x.frustumCulled=!1,i.add(x),n.set(l,x)}r.position.set(c,h,u),r.rotation.y=d,r.scale.setScalar(f),r.updateMatrix(),x.setMatrixAt(x.count++,r.matrix)}return(l=[],c,h,u)=>{for(const d of n.values())d.count=0;for(const d of l){const f=c.player(d.driver),p=f==null?void 0:f.root.position,x=(p==null?void 0:p.x)??d.x*e,m=(p==null?void 0:p.z)??d.y*e;if(Math.hypot(x-h,m-u)>24*e)continue;const g=(f==null?void 0:f.heading)??0,y=f?d.parcel?-.19:.96:0,v=x+Math.sin(g)*y,M=m+Math.cos(g)*y,E=t(v,M);d.parcel||o("cart",v,E,M,g,1,l.length);for(let S=0;S<d.quantity;S++){s.set(d.parcel?.23:(S%2-.5)*.38,0,d.parcel?0:(Math.floor(S/2)-.5)*.45);const _=s.x*Math.cos(g)+s.z*Math.sin(g),b=s.z*Math.cos(g)-s.x*Math.sin(g);o(d.good,v+_,E+(d.parcel?f?.8:0:.51),M+b,g,1.1,l.length*4)}}for(const d of n.values())d.visible=d.count>0,d.count&&(d.instanceMatrix.needsUpdate=!0)}}function J0(i){const e=[];function t(s,a,o,l,c,h=[0,0,0]){const u=s.index?s.toNonIndexed():s;u!==s&&s.dispose(),u.deleteAttribute("uv"),u.applyMatrix4(new qe().makeRotationFromEuler(new En(...h))),u.translate(o,l,c);const d=new Be(a),f=new Float32Array(u.attributes.position.count*3);for(let p=0;p<f.length;p+=3)d.toArray(f,p);u.setAttribute("color",new nn(f,3)),e.push(u)}const n=(s,a,o,l,c,h,u,d)=>t(new Pn(c,h,u),s,a,o,l,d);if(i==="fire"){for(let s=0;s<7;s++){const a=s*Math.PI*2/7;t(new er(.15),s%2?9145216:6446680,.46*Math.cos(a),.11,.46*Math.sin(a))}for(const s of[-.6,.7])n(7096112,0,.13,0,1,.18,.2,[0,s,0]);t(new cn(.29,.84,6),16745257,-.04,.49,0,[0,.3,-.12]),t(new cn(.16,.58,5),16769946,.11,.36,.15,[0,0,.16])}else if(i==="tent"){for(const o of[-1,1])n(6917494,0,.54,o*.39,2.55,.09,1.36,[o*.92,0,0]),n(12890247,0,.06,o*.79,2.65,.09,.1);n(12890247,0,1.1,0,2.75,.1,.11);for(const o of[-1,1])n(6441783,o*1.19,.55,0,.08,1.09,.08);n(4668209,0,.07,0,2.34,.11,.86)}else{n(7295545,-.38,.8,0,.14,1.6,.15),n(10650459,.06,1.54,0,1,.13,.15),n(9664085,.2,1.04,0,.68,.71,.14),n(3428173,.2,1.04,.09,.57,.59,.04),n(16763751,.2,1.05,.14,.22,.32,.07),n(11965794,.2,1.24,.15,.36,.075,.1),n(10254163,.4,.33,.42,.85,.1,.3);for(const s of[.08,.7])n(6902332,s,.16,.42,.08,.32,.22)}const r=Kr(e);for(const s of e)s.dispose();return r}function $0(i,e,t){const n=new Map,r=new qe;let s,a=[];return function(l=[]){if(!(a.length===l.length&&l.every((c,h)=>c.kind===a[h].kind&&c.x===a[h].x&&c.y===a[h].y))){a=l;for(const c of n.values())c.count=0;for(const c of l){let h=n.get(c.kind);if(h||(s??(s=new Wr({vertexColors:!0,emissive:2169616,emissiveIntensity:.25})),h=new Ga(J0(c.kind),s,c.kind==="refuge"?1:Eg),h.name="camp-"+c.kind,h.frustumCulled=!1,h.count=0,i.add(h),n.set(c.kind,h)),h.count>=h.instanceMatrix.count)continue;const u=(c.x+(c.kind==="tent"?.5:0))*e,d=c.y*e;r.makeTranslation(u,t(u,d),d),h.setMatrixAt(h.count++,r)}for(const c of n.values())c.visible=c.count>0,c.instanceMatrix.needsUpdate=!0}}}const Q0=900;function j0(){let i,e=!1;return(t,n)=>e?!0:(i??(i=n+Q0),t&&!t.ready&&!t.settled&&n<i?!1:(e=!0,!0))}const Ii=Object.freeze({width:2048,height:1644,left:-16,right:70,bottom:-49,top:20,bakeEye:100,bakeNear:1,bakeFar:190,pitch:1.24,exposure:1.11});var e_="/assets/street-day-DfogIqk5.webp",t_="/assets/street-night-C74y5n3X.webp",n_="/assets/street-depth-hWNnyFZv.png";const i_=new D(0,Math.cos(Ii.pitch),-Math.sin(Ii.pitch)),r_=new D(0,Math.sin(Ii.pitch),Math.cos(Ii.pitch)),s_=`
  in vec3 position;
  out vec2 screenUV;
  void main() {
    screenUV = position.xy * .5 + .5;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`,a_=`
  precision highp float;
  uniform sampler2D dayMap, nightMap, depthMap;
  uniform vec4 viewRect, atlasRect, zRange;
  uniform vec3 fogColor;
  uniform float daylight, density, nearPlane;
  in vec2 screenUV;
  out vec4 pixel;
  void main() {
    vec2 uv = (viewRect.xy + (screenUV * 2. - 1.) * viewRect.zw - atlasRect.xy) / atlasRect.zw;
    if (any(lessThan(uv, vec2(0.))) || any(greaterThan(uv, vec2(1.)))) {
      pixel = vec4(fogColor, 1.);
      gl_FragDepth = 1.;
      return;
    }
    vec2 packedDepth = texture(depthMap, uv).rg;
    float bakedZ = dot(packedDepth, vec2(65280., 255.)) / 65535.;
    float cameraDepth = zRange.z - (zRange.x - bakedZ * zRange.y);
    bool sky = bakedZ > .99999;
    gl_FragDepth = sky ? 1. : clamp((cameraDepth - nearPlane) * zRange.w, 0., 1.);
    vec3 color;
    if (daylight == 0.) {
      color = texture(nightMap, uv).rgb;
    } else if (daylight == 1.) {
      color = texture(dayMap, uv).rgb;
    } else {
      color = mix(texture(nightMap, uv).rgb, texture(dayMap, uv).rgb, daylight);
    }
    float fog = sky ? 0. : 1. - exp(-density * density * cameraDepth * cameraDepth);
    pixel = vec4(mix(color, fogColor, fog), 1.);
  }
`;function lh(i,e,t,n=!1){if(typeof createImageBitmap!="function"||t<Math.max(Ii.width,Ii.height))return null;const r=new AbortController,s=new Set,a=new Map,o=new Map,l=Ii;let c,h,u=!1,d=!1;function f(){r.abort(),u=!1,c&&(c.removeFromParent(),c.geometry.dispose(),c.material.dispose(),c=null);for(const[y,v]of a)v.add(y);for(const[y,v]of o)y.layers.mask=v;a.clear(),o.clear();for(const y of s)y.dispose(),y.image.close();s.clear()}async function p(y,v){const M=await fetch(y,{credentials:"omit",signal:r.signal});if(!M.ok)throw new Error("Street art unavailable");const E=await createImageBitmap(await M.blob(),{imageOrientation:"flipY",premultiplyAlpha:"none",colorSpaceConversion:"none"});if(r.signal.aborted||E.width!==l.width||E.height!==l.height)throw E.close(),new Error("Street art unavailable");const S=new Wt(E);return S.flipY=!1,S.generateMipmaps=!1,S.colorSpace="",S.minFilter=S.magFilter=v?1003:1006,S.needsUpdate=!0,s.add(S),S}const x={dayMap:{value:null},nightMap:{value:null},depthMap:{value:null},viewRect:{value:new ft},atlasRect:{value:new ft(l.left,l.bottom,l.right-l.left,l.top-l.bottom)},zRange:{value:new ft(l.bakeEye-l.bakeNear,l.bakeFar-l.bakeNear,0,0)},fogColor:{value:new Be},daylight:{value:0},density:{value:0},nearPlane:{value:0}},m=Promise.all([p(e_,!1),p(t_,!1),p(n_,!0)]).then(([y,v,M])=>{if(r.signal.aborted)return;x.dayMap.value=y,x.nightMap.value=v,x.depthMap.value=M;const E=new Xl({glslVersion:ha,uniforms:x,vertexShader:s_,fragmentShader:a_,depthWrite:!0,depthTest:!0,depthFunc:1,toneMapped:!1,blending:0});c=new kt(new xn(2,2),E),c.frustumCulled=!1,c.renderOrder=-1e6,c.name="Prelit town scenery",h=performance.now(),n||g()}).catch(f).finally(()=>{d=!0});function g(y=!1){if(!(!c||u||y&&performance.now()-h<240))try{i.add(c);for(const v of e())v.children.length===0&&v.parent?a.set(v,v.parent):(o.set(v,v.layers.mask),v.layers.set(1));for(const v of a.keys())v.removeFromParent();u=!0}catch{f()}}return{loaded:m,activate:g,get ready(){return u},get settled(){return d},update(y,v,M,E){x.viewRect.value.set(v.x,v.dot(i_),y.right,y.top),x.zRange.value.z=y.position.dot(r_),x.zRange.value.w=1/(y.far-y.near),x.nearPlane.value=y.near,x.fogColor.value.copy(E.color).convertLinearToSRGB(),x.density.value=E.density;const S=(M%lr/lr-.48)*Math.PI*2;x.daylight.value=wn.smoothstep(Math.cos(S),-.42,.72)},dispose:f}}const ch=1.24,hh=44,o_=17.5,l_=1.15;function c_(i,e,t){return Math.max(e,Math.min(t,i))}function h_(i,e){const t=Math.hypot((i-11.55)/4.9,(e-13.05)/3.65),n=c_((t-.46)/(1.42-.46),0,1);return 1-n*n*(3-2*n)}function u_(i,e,t){return i==null||t||e>16?1:-Math.expm1(-15*i)}function uh(i,e,t){const n=h_(i,e);return{distance:o_*(t<1?1.12:1)*(1+.22*n),northOffset:l_-1.9*n}}const d_=i=>({antialias:!i,alpha:!1,powerPreference:"low-power"});function f_(i){const e=i.getContextAttributes();return{alpha:e.alpha,antialias:e.antialias,depth:e.depth,stencil:e.stencil,premultipliedAlpha:e.premultipliedAlpha,preserveDrawingBuffer:e.preserveDrawingBuffer,desynchronized:e.desynchronized,samples:i.getParameter(i.SAMPLES)}}function p_(i,e,t,n){const r=new cu;let s,a,o,l,c;const h=Ao(e);try{s=new Tg({canvas:i,context:e}),s.setPixelRatio(n),s.outputColorSpace=Ot,s.toneMapping=4,s.toneMappingExposure=t?1.28:1.11,s.shadowMap.enabled=!h,s.shadowMap.type=1,s.shadowMap.autoUpdate=!1,s.shadowMap.needsUpdate=!0,h&&(c=lh(r,()=>a.staticScenery,s.capabilities.maxTextureSize)),a=O0(r,t,h,{collectStaticScenery:h||t}),r.fog.density=.013,o=V0(r,h),l=W0(r,a.glow)}catch(I){throw c==null||c.dispose(),To(r,!0),s==null||s.dispose(),I}const u=j0(),d=$0(r,Le,ei),f=Z0(r,Le,ei),p=Y0(r,h),x=new vn(hh,1,.13,190),m=new to(-1,1,1,-1,x.near,x.far),g=new D,y=new D;let v,M,E;function S(I,U){const k=c!=null&&c.ready?m:x;if(k===m){const z=I*Math.tan(hh*Math.PI/360),K=z*x.aspect;(z!==k.top||K!==k.right)&&(Object.assign(k,{left:-K,right:K,top:z,bottom:-z}),k.updateProjectionMatrix())}return k.position.set(y.x,y.y+I*Math.sin(ch),y.z+I*Math.cos(ch)),k.lookAt(y),k.updateMatrixWorld(),k===m?c.update(k,y,U,r.fog):a.prepareView(k),k}async function _(I){if(c&&await c.loaded,!I())return null;const U=Math.max(1,Math.ceil(1/s.getPixelRatio()));s.setSize(U,U,!1);const{distance:k,northOffset:z}=uh(10,13,1);y.set(10*Le,ei(10*Le,13*Le)+.25,13*Le-z);const K=S(k,Date.now());return s.render(r,K),e.flush(),s.shadowMap.needsUpdate=!0,K===m?"orthographic":"perspective"}let b=!1;function R(){h||!t||b||(b=!0,c=lh(r,()=>a.staticScenery,s.capabilities.maxTextureSize,!0))}function A(I,U,k=n){k!==s.getPixelRatio()&&s.setPixelRatio(k),x.aspect=I/U,x.updateProjectionMatrix(),s.setSize(I,U,!1),E=[e.drawingBufferWidth,e.drawingBufferHeight],M=s.getCurrentViewport(new ft).toArray()}function C({visual:I,now:U,time:k,sinceRing:z,clock:K,reduced:G,position:H,face:Z,moving:ae}){var te;if(!u(c,performance.now()))return null;b&&(c==null||c.activate(ae));const{realm:Ee,own:q,hiddenCrystals:ie}=I,xe=v==null?null:Math.max(0,(U-v)/1e3);o.update(Ee,q,k,xe??0,G,K,H,Z);const ue=(te=o.player(q))==null?void 0:te.root.position;if(!ue)return null;const pe=u_(xe,g.distanceToSquared(ue),G);v=U,g.lerp(ue,pe);const{distance:Ne,northOffset:gt}=uh(g.x/Le,g.z/Le,x.aspect);y.set(g.x,g.y+.25,g.z-gt);const Ue=a.update(G?0:k,z,G,ie,ue.x/Le,ue.z/Le,K,Ee.market),Ve=S(Ne,K);o.faceHealthBars(Ve.quaternion);const Ze=p(K,k,G,ue.x/Le,ue.z/Le,Ve,a.trailLabels,Ee.market);return f(Ee.freight,o,ue.x,ue.z),Ze&&Ue.push(Ze.name),d(Ee.scenery),Ue.push(...Ag(Ee.scenery??[],ue.x/Le,ue.z/Le)),l(Ee.effects,K,G),s.render(r,Ve),{projection:Ve===m?"orthographic":"perspective",buffer:E,viewport:M,landmarks:Ue,actorCount:o.count,own:{x:ue.x/Le,y:ue.z/Le},ownHandle:q,cameraWorld:Ve.matrixWorld.toArray(),inverseProjection:Ve.projectionMatrixInverse.toArray(),enemies:Ee.enemies.map(le=>{const re=o.player(le.id).root.position;return{handle:le.id,tileX:le.x,tileY:le.y,x:re.x,y:re.y+.81,z:re.z}})}}function L(){var k;const I={...s.info.memory,programs:s.info.programs.length};c==null||c.dispose(),r.traverse(z=>{var K;z.isLight&&((K=z.shadow)==null||K.dispose())}),To(r,!0),s.dispose();const U={...s.info.memory,programs:((k=s.info.programs)==null?void 0:k.length)??0};return s.forceContextLoss(),{before:I,after:U,lost:e.isContextLost()}}function B(){v=void 0,o.update(null,null,0,0,!0,0),l([],0,!0),d([]),f([],o,0,0)}return{resize:A,draw:C,prepareStaticStreet:_,prepareAdaptiveStreet:R,clearOccupants:B,dispose:L}}function dh(i){var e;try{(e=i==null?void 0:i.getExtension("WEBGL_lose_context"))==null||e.loseContext()}catch{}}function m_(i,e,t=()=>new OffscreenCanvas(1,1)){const n=t(),r=n.getContext("webgl2",i);if(!r)throw new Error("WebGL2 unavailable");const s=e(r),a={surface:n,gl:r,stockFormat:s,sourceSamples:s.samples};if(!i.antialias||!s.antialias||s.samples<=1||!Ao(r))return a;let o;try{const l=t();if(o=l.getContext("webgl2",{...i,antialias:!1}),o&&Ao(o)){const c=e(o);if(Object.keys(s).every(u=>u==="antialias"||u==="samples"||s[u]===c[u])&&!c.antialias&&(c.samples===0||c.samples===1))return dh(r),{surface:l,gl:o,stockFormat:s,sourceSamples:c.samples}}}catch{}return dh(o),a}let on,Li,dn,fh,ra,sa=!1,ph,mh,ss,Lo,gh,_h=!1,aa=!1;function xh(i,e){({surface:Li,gl:dn,stockFormat:Lo,sourceSamples:gh}=m_(d_(i),f_)),Li.addEventListener("webglcontextlost",ni),on=p_(Li,dn,i,e)}function g_(){const i=Li.transferToImageBitmap();return dn.viewport(0,0,ph,mh),i}function ni(){self.postMessage({type:"failed"})}function __(i){const e=ra=dn.fenceSync(dn.SYNC_GPU_COMMANDS_COMPLETE,0);if(!e){ni();return}dn.flush();let t;function n(){if(sa)return;const r=dn.clientWaitSync(e,0,0);if(r===dn.TIMEOUT_EXPIRED){t=performance.now(),setTimeout(n,8);return}if(dn.deleteSync(e),ra=null,r===dn.WAIT_FAILED||dn.isContextLost()){ni();return}try{i(t)}catch{ni()}}n()}self.onmessage=({data:i})=>{try{if(i.type==="prepare-street"){if(!on){xh(i.small,i.ratio);const x=()=>!aa&&!sa;on.prepareStaticStreet(x).then(m=>{m&&x()&&self.postMessage({type:"street-prepared",projection:m})}).catch(()=>{x()&&ni()})}return}if(i.type==="claim-street"){aa=!0;return}if(i.type==="prepare-adaptive-street"){aa&&!sa&&(on==null||on.prepareAdaptiveStreet());return}if(i.type==="clear-occupants"){ss=void 0,on==null||on.clearOccupants();return}if(i.type==="stop"){sa=!0,ra&&dn.deleteSync(ra),Li==null||Li.removeEventListener("webglcontextlost",ni);const x=on==null?void 0:on.dispose();self.postMessage({type:"stopped",generation:i.generation,resources:x}),self.close();return}const{small:e,ratio:t,width:n,height:r,bufferWidth:s,bufferHeight:a,frame:o,generation:l,revision:c,id:h}=i;aa=!0;const u=performance.now();if(on||xh(e,t),!_h){if(JSON.stringify(Lo)!==JSON.stringify(i.format)){ni();return}_h=!0}if(c!==fh){if(on.resize(n,r,t),dn.drawingBufferWidth!==s||dn.drawingBufferHeight!==a){ni();return}ph=Math.round(n*t),mh=Math.round(r*t),fh=c}const d=performance.now();if(ss=o.visual??ss,!ss)throw Error("Missing street projection");o.visual=ss;const f=on.draw(o),p=performance.now();if(!f){self.postMessage({type:"empty",generation:l,revision:c,id:h});return}__(x=>{const m=g_();try{self.postMessage({type:"frame",generation:l,revision:c,id:h,pick:f,bitmap:m,timing:{origin:performance.timeOrigin,received:u,start:d,submitted:p,fenceObserved:performance.now(),renderCost:Math.max(p,x??p)-d,sourceSamples:gh,presenterSamples:Lo.samples}},[m])}catch(g){throw m.close(),g}})}catch{ni()}}})();
