import {quizItems,quizSourceManifest} from './quiz-items.js';
import {quizReviews} from './quiz-review.js';
export const quizSources=quizSourceManifest;
export const quizCatalog=quizItems.map(item=>{
 const review=quizReviews[item.id];
 if(!review)throw Error(`Missing quiz adjudication: ${item.id}`);
 return {...item,...review};
});
function reference(item){
 return `Quiz ${item.chapter} · Question ${item.number} (${item.file}) · ${item.slideEvidence.map(e=>`Chapter ${e.chapter}, ${e.slides.length===1?'slide':'slides'} ${e.slides.join(', ')}`).join(' · ')}${item.restoration?` · ${item.restoration}`:''}`;
}
export const quizQuestions=quizCatalog.filter(item=>item.status==='slide-supported'&&['true-false','multiple-choice'].includes(item.format)).map(item=>({
 id:item.id,chapter:item.chapter,topic:item.topic,type:item.format,prompt:item.restoredPrompt||item.prompt,choices:item.choices,
 answer:typeof item.answer==='boolean'?Number(!item.answer):item.answer,explanation:item.explanation,
 reference:reference(item),concept:`quiz-${item.chapter}-${item.topic.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`,
 origin:'quiz',quizSource:{file:item.file,question:item.number,chapter:item.chapter,format:item.format,wording:item.restoration?'formula-transcribed':'original',originalPrompt:item.prompt},
 slideEvidence:item.slideEvidence,whyNot:{},whyNotCheck:[],
}));
export const quizRecall=quizCatalog.filter(item=>item.status==='slide-supported'&&['written','fill-in'].includes(item.format)).map(item=>({...item,reference:reference(item)}));
