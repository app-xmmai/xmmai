/* XMM voice engine: free, in-browser, no server. STT = Whisper (transformers.js), TTS = Kokoro (kokoro-js). Models download once from Hugging Face and are cached by the browser. */
(function(){
var TF="https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/+esm",KK="https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm";
var sttP=null,ttsP=null,ttsDead=false,sttDead=false;
var LN={en:"english",de:"german",es:"spanish",fa:"persian",ar:"arabic"};
function loadSTT(){if(sttP||sttDead)return sttP;
 sttP=import(TF).then(function(m){return m.pipeline("automatic-speech-recognition","Xenova/whisper-tiny",{device:"wasm"})}).catch(function(e){sttDead=true;sttP=null;throw e});return sttP}
function loadTTS(){if(ttsP||ttsDead)return ttsP;
 ttsP=import(KK).then(function(m){return m.KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:"q8",device:"wasm"})}).catch(function(e){ttsDead=true;ttsP=null;throw e});return ttsP}
function pcm(blob){return blob.arrayBuffer().then(function(ab){var A=window.AudioContext||window.webkitAudioContext,c=new A({sampleRate:16000});
 return c.decodeAudioData(ab).then(function(b){var d=b.getChannelData(0);try{c.close()}catch(e){}return d})})}
window.XMM_STT=function(blob,lc){return Promise.all([loadSTT(),pcm(blob)]).then(function(r){
 var o={task:"transcribe",language:LN[lc]||"english"};return r[0](r[1],o)}).then(function(x){return(x&&x.text||"").trim()})};
window.XMM_TTS=function(text,lc){if(ttsDead||!/^(en|es)$/.test(lc))return Promise.resolve(null);
 var p=ttsP||loadTTS();if(!p)return Promise.resolve(null);
 return p.then(function(t){return t.generate(text,{voice:lc==="es"?"ef_dora":"af_heart"})}).then(function(a){return a.toBlob()}).catch(function(){return null})};
window.XMM_TTS_READY=function(){return ttsP&&ttsP.__ready};
window.XMM_PRELOAD=function(lc){try{loadTTS()&&loadTTS().then(function(){ttsP.__ready=1}).catch(function(){})}catch(e){}if(!window.SpeechRecognition&&!window.webkitSpeechRecognition){try{loadSTT()&&loadSTT().catch(function(){})}catch(e){}}};
})();
