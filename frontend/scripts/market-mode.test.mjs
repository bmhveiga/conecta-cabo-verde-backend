import assert from "node:assert/strict";
import test from "node:test";
import {mercadoMode,getVisiblePreviewModules} from "../lib/modules.ts";
test("Mercado mode explicitly overrides preview module settings",()=>{
 const before=process.env.CONECTA_MERCADO_MODE,prev=process.env.CONECTA_PREVIEW_MODULES;
 try{process.env.CONECTA_PREVIEW_MODULES="mercado";
 for(const mode of ["hidden","preview","functional"]){process.env.CONECTA_MERCADO_MODE=mode;assert.equal(mercadoMode(),mode);assert.equal(getVisiblePreviewModules().some(m=>m.id==="mercado"),mode!=="hidden");}
 } finally{if(before===undefined)delete process.env.CONECTA_MERCADO_MODE;else process.env.CONECTA_MERCADO_MODE=before;if(prev===undefined)delete process.env.CONECTA_PREVIEW_MODULES;else process.env.CONECTA_PREVIEW_MODULES=prev;}
});
