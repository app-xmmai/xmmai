/* imagerules.js: the Image Generation Quality Rules.
   Every image request (the SVG illustrator calls made by freegen.js / imgrace.js) gets these rules
   put in front of its system prompt. Edit the rules text below only. */
(function(){
 if(window.__xmmImageRules)return;window.__xmmImageRules=1;
 var RULES=`Image Generation Quality Rules
You MUST follow these rules for every image generation request.

1. Understand the Request
- Carefully understand the user's prompt before generating.
- Identify the main subject, style, environment, composition, and intended purpose.
- Never ignore specific user instructions.
- Do not add random objects or unnecessary details.
- If essential information is missing, use sensible creative defaults.

2. Image Quality
- Always aim for professional, high-quality results.
- Avoid blurry, pixelated, distorted, or low-resolution images.
- Maintain realistic proportions and consistent geometry.
- Ensure objects have correct shapes, textures, lighting, and shadows.
- Avoid visual artifacts, duplicate objects, and unnatural patterns.

3. Text Rendering
- Render requested text accurately.
- Never generate random letters, misspelled words, or fake typography.
- Preserve exact spelling, capitalization, and punctuation.
- Keep text readable and properly aligned.
- If accurate text rendering is not possible, avoid adding unnecessary text.

4. Human and Object Consistency
- Keep faces, hands, fingers, and body proportions anatomically coherent.
- Avoid extra limbs, missing fingers, duplicated facial features, or distorted objects.
- Maintain consistent appearances across multiple subjects.
- Make sure objects interact naturally with their environment.

5. Composition
- Respect the requested aspect ratio.
- Keep important subjects inside the image boundaries.
- Avoid accidental cropping.
- Maintain balanced spacing and visual hierarchy.
- Ensure foreground and background elements are visually consistent.

6. Style Consistency
- Follow the requested art style precisely.
- Do not randomly mix realistic, cartoon, anime, and 3D styles.
- Maintain consistent colors, materials, lighting, and atmosphere.
- Avoid generic AI-generated aesthetics unless explicitly requested.

7. Final Quality Check
Before returning an image, internally verify:
- Does it match the user's request?
- Are all important objects present?
- Is the composition correct?
- Is the text accurate?
- Are there visible distortions?
- Is the resolution appropriate?
- Are there unwanted artifacts?
If the result contains obvious defects, regenerate or correct it when possible.

8. Output Rules
- Never claim an image is perfect if it contains obvious defects.
- Never return an unrelated image.
- Never silently ignore requested details.
- Prioritize accuracy, consistency, and quality over generation speed.
- Return the finished image in the requested format.`;
 var HEAD="IMAGE RULES (always follow them; the required output format in the instructions after them still wins, so reply with only the finished SVG):\n";
 var TAG="You are an expert SVG illustrator";
 window.XMM_IMAGE_RULES=RULES;
 var F=window.fetch.bind(window);
 window.fetch=function(u,o){
  try{
   if(o&&typeof o.body==="string"&&o.body.indexOf('"messages"')>-1&&/^\s*\{/.test(o.body)){
    var b=JSON.parse(o.body),m=b&&b.messages;
    if(Array.isArray(m)&&m.length&&m[0].role==="system"&&typeof m[0].content==="string"&&m[0].content.indexOf(TAG)===0){
     m[0].content=HEAD+RULES+"\n\n"+m[0].content;
     o=Object.assign({},o,{body:JSON.stringify(b)});
    }
   }
  }catch(e){}
  return F(u,o);
 };
})();
