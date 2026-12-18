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

 var REF_NOTE="ANIMAL AND CHARACTER BUILD GUIDE. Subjects with bodies must be built like this finished cow (1024x1024, facing left): ONE solid rounded body shape; the head is a separate shape that OVERLAPS the front of the body (never floating, never a blob beside it); ear, horns, eye with a white highlight, snout with nostrils; four legs that start under the body and go to the ground with hooves or paws, far-side legs slightly darker; the tail attached to the rear; spots or patterns drawn inside the body with a clipPath so they never leave it; a soft ground shadow; sky, hills and grass behind it. If the subject is a cow, copy this reference closely and only change what the request changes. For any other animal, keep the same construction and swap the proportions, head, legs, ears, tail and colours to fit that animal. Reference SVG:\n";
 var REF=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aaeea"/><stop offset="1" stop-color="#cfeaff"/></linearGradient><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fcf5a"/><stop offset="1" stop-color="#3f9a3a"/></linearGradient><linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe3ea"/></linearGradient><clipPath id="bc"><path id="bp" d="M330 560Q330 505 400 500L690 500Q770 505 775 570L770 665Q765 725 700 730L400 730Q335 725 330 665Z"/></clipPath><g id="lg"><path d="M0 0h46v150q0 10-10 10h-26q-10 0-10-10z"/><path d="M-2 150h50v26q0 8-8 8h-32q-10 0-10-8z" fill="#3b2a22"/></g></defs><rect width="1024" height="1024" fill="url(#sk)"/><circle cx="170" cy="150" r="70" fill="#fff6bf"/><g fill="#fff" opacity=".92"><ellipse cx="560" cy="170" rx="130" ry="40"/><ellipse cx="640" cy="150" rx="90" ry="38"/><ellipse cx="800" cy="260" rx="110" ry="32"/></g><path d="M0 560Q200 470 420 540T1024 500V1024H0z" fill="#58b04c"/><rect y="640" width="1024" height="384" fill="url(#gr)"/><ellipse cx="560" cy="905" rx="280" ry="34" fill="#1f5a22" opacity=".35"/><use href="#lg" fill="#c9ced9" transform="translate(405 700)"/><use href="#lg" fill="#c9ced9" transform="translate(715 700)"/><path d="M776 560Q835 590 828 690" fill="none" stroke="#2b2b2b" stroke-width="12" stroke-linecap="round"/><path d="M828 680q-22 20-6 52q22-4 16-30z" fill="#2b2b2b"/><path d="M330 560Q330 505 400 500L690 500Q770 505 775 570L770 665Q765 725 700 730L400 730Q335 725 330 665Z" fill="url(#bd)" stroke="#9aa0ad" stroke-width="3"/><g clip-path="url(#bc)" fill="#26262b"><path d="M430 500q70-10 90 40q10 50-50 70q-60 10-70-40q-10-50 30-70z"/><path d="M620 590q50-20 80 10q30 50-10 90q-50 30-80-10q-20-50 10-90z"/><path d="M340 640q40-20 60 10q10 40-30 60l-40-10z"/></g><ellipse cx="620" cy="735" rx="42" ry="20" fill="#f6a5b5"/><g fill="#f6a5b5"><circle cx="602" cy="752" r="8"/><circle cx="638" cy="752" r="8"/></g><use href="#lg" fill="#f4f6fa" transform="translate(355 700)"/><use href="#lg" fill="#f4f6fa" transform="translate(665 700)"/><path d="M360 560Q320 450 275 455Q215 470 215 530Q215 600 265 610Q330 620 360 600z" fill="url(#bd)" stroke="#9aa0ad" stroke-width="3"/><path d="M300 470q30-22 62 4q-4 22-32 22z" fill="#26262b"/><path d="M232 565Q200 570 198 605Q200 640 245 642Q290 638 292 600Q290 565 250 560z" fill="#f6a5b5" stroke="#d98b9c" stroke-width="3"/><ellipse cx="226" cy="596" rx="8" ry="11" fill="#7a3b4a"/><ellipse cx="265" cy="598" rx="8" ry="11" fill="#7a3b4a"/><ellipse cx="262" cy="492" rx="48" ry="20" transform="rotate(-25 262 492)" fill="#26262b"/><path d="M318 458q30-60 50-48q10 20-22 58z" fill="#f4e7c0" stroke="#b9a56c" stroke-width="3"/><circle cx="285" cy="520" r="15" fill="#fff"/><circle cx="283" cy="521" r="9" fill="#1a1a1a"/><circle cx="280" cy="517" r="3" fill="#fff"/></svg>`;
 var HEAD="IMAGE RULES (always follow them; the required output format in the instructions after them still wins, so reply with only the finished SVG):\n";
 var TAG="You are an expert SVG illustrator";
 window.XMM_IMAGE_RULES=RULES;window.XMM_IMAGE_REF=REF;
 var F=window.fetch.bind(window);
 window.fetch=function(u,o){
  try{
   if(o&&typeof o.body==="string"&&o.body.indexOf('"messages"')>-1&&/^\s*\{/.test(o.body)){
    var b=JSON.parse(o.body),m=b&&b.messages;
    if(Array.isArray(m)&&m.length&&m[0].role==="system"&&typeof m[0].content==="string"&&m[0].content.indexOf(TAG)===0){
     m[0].content=HEAD+RULES+"\n\n"+REF_NOTE+REF+"\n\n"+m[0].content;
     o=Object.assign({},o,{body:JSON.stringify(b)});
    }
   }
  }catch(e){}
  return F(u,o);
 };
})();
