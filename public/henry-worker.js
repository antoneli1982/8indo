'use strict';

// Inference runs in this worker. Only the runtime and model files are downloaded.
const distribution='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/';
const modelId='onnx-community/Qwen2.5-0.5B-Instruct';
const revision='516c8d04add8a80c5228f32102b57953b8d421a9';
let generator,TextStreamer;
self.onmessage=async({data})=>{
 const {id}=data;
 try{
  if(data.type==='load'){
   const lib=await import(distribution+'transformers.min.js');
   lib.env.allowLocalModels=!!data.cachedOnly;
   lib.env.useBrowserCache=true;
   lib.env.backends.onnx.wasm.numThreads=1;
   lib.env.backends.onnx.wasm.wasmPaths=distribution;
   TextStreamer=lib.TextStreamer;
   let previous=-1;
   generator=await lib.pipeline('text-generation',modelId,{
    revision,dtype:'q8',device:'wasm',local_files_only:!!data.cachedOnly,
    progress_callback:event=>{
     if(event.status==='progress'&&event.file?.endsWith('.onnx')&&event.total>0){
      const percent=Math.floor(event.loaded*100/event.total);
      if(percent!==previous){previous=percent;self.postMessage({id,progress:percent})}
     }
    }
   });
   self.postMessage({id,result:true});return;
  }
  if(!generator)throw Error('O modelo ainda não está pronto.');
  let partial='';
  const streamer=new TextStreamer(generator.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:chunk=>{
   partial+=chunk;self.postMessage({id,partial});
  }});
  const outputs=await generator(data.messages,{max_new_tokens:240,do_sample:false,repetition_penalty:1.08,return_full_text:false,streamer});
  const generated=outputs[0]?.generated_text;
  const text=typeof generated==='string'?generated:generated?.at(-1)?.content;
  self.postMessage({id,result:String(text||partial).trim()});
 }catch(error){self.postMessage({id,error:String(error?.message||'Falha no modelo local.')})}
};