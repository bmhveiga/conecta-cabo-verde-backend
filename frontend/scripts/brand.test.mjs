import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {brand,brandOpenGraph,siteOrigin} from "../lib/brand.ts";

const read=name=>readFileSync(new URL("../public/brand/"+name,import.meta.url));
test("Canonical public brand and configured deployment origin",()=>{
  assert.equal(brand.name,"konekta.cv");
  assert.equal(brandOpenGraph.siteName,brand.name);
  assert.equal(brandOpenGraph.images[0].width,1200);
  assert.equal(siteOrigin(),undefined);
  assert.equal(siteOrigin("https://example.test/foo").href,"https://example.test/");
  assert.equal(siteOrigin("javascript:alert(1)"),undefined);
  assert.equal(siteOrigin("https://user:pass@example.test"),undefined);
});
test("Original vector assets and correctly sized raster exports are present",()=>{
  for(const asset of ["logo","logo-dark","logo-mono","symbol","symbol-dark","symbol-mono","compact","social"]){
    const svg=read(asset+".svg").toString();
    assert.match(svg,/<svg[^>]+viewBox=/);
    assert.match(svg,/<title>[^<]*konekta\.cv/);
    assert.doesNotMatch(svg,/<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/i);
  }
  const dimensions={"favicon-32.png":[32,32],"app-icon-192.png":[192,192],"app-icon-512.png":[512,512],"apple-touch-icon.png":[180,180],"social.png":[1200,630]};
  for(const [file,size] of Object.entries(dimensions)){
    const png=read(file);
    assert.equal(png.subarray(1,4).toString(),"PNG");
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],size,file);
  }
});
test("Primary brand text and accent combinations meet normal text contrast",()=>{
  const lum=hex=>{const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];};
  for(const [a,b] of [[brand.primary,"#FCFDFB"],[brand.accent,brand.primary],["#176451","#FFFFFF"],["#172E33","#FCFDFB"]]){
    const l=[lum(a),lum(b)].sort((a,b)=>b-a);
    assert.ok((l[0]+.05)/(l[1]+.05)>=4.5,a+" "+b);
  }
});
