import {quizItems,quizSourceManifest} from './quiz-items.js';
import {quizReviews} from './quiz-review.js';
import {chapter12Quiz} from './quiz-chapter-12.js';
import {fillInChoices,fillInPracticePrompts} from './quiz-fill-in-choices.js';
export const quizSources=quizSourceManifest;
const legacyCatalog=quizItems.map(item=>{
 const review=quizReviews[item.id];
 if(!review)throw Error(`Missing quiz adjudication: ${item.id}`);
 return {...item,...review};
});
export const quizCatalog = [...legacyCatalog, ...chapter12Quiz];
export const quizChapterNumbers = [...new Set(quizCatalog.map(item => item.chapter))];
export const isSupportedQuizItem = item => ['slide-supported','reference-supported','assignment-supported'].includes(item.status);

function reference(item){
 if (item.status === 'assignment-supported') {
   return `Quiz ${item.chapter} · Question ${item.number} · Canvas assignment, PDF page ${item.assignmentPage}`;
 }
 if (item.status === 'reference-supported') {
   return `Quiz ${item.chapter} · Question ${item.number} · Independently checked study answer`;
 }
 return `Quiz ${item.chapter} · Question ${item.number} (${item.file}) · ${item.slideEvidence.map(e=>`Chapter ${e.chapter}, ${e.slides.length===1?'slide':'slides'} ${e.slides.join(', ')}`).join(' · ')}${item.restoration?` · ${item.restoration}`:''}`;
}
export const quizQuestions=quizCatalog.filter(item=>isSupportedQuizItem(item)&&!item.recallOnly&&
 (['true-false','multiple-choice'].includes(item.format)||fillInChoices[item.id])).map(item=>{
 const adapted = fillInChoices[item.id];
 return {
   id:item.id,chapter:item.chapter,topic:item.topic,type:adapted?'multiple-choice':item.format,
   prompt:fillInPracticePrompts[item.id]||item.restoredPrompt||item.prompt,choices:adapted||item.choices,
   answer:adapted?0:typeof item.answer==='boolean'?Number(!item.answer):item.answer,explanation:item.explanation,
   reference:reference(item),concept:`quiz-${item.chapter}-${item.topic.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`,
   origin:'quiz',quizSource:{file:item.file,question:item.number,chapter:item.chapter,format:item.format,
     wording:adapted?'fill-in-adapted':item.restoration?'formula-transcribed':'original',originalPrompt:item.prompt,
     ...(adapted ? {recallAnswer:item.answer} : {})},
   slideEvidence:item.slideEvidence ?? [],whyNot:{},whyNotCheck:[],
 };
});
export const quizRecall=quizCatalog.filter(item=>isSupportedQuizItem(item)&&
 (item.recallOnly||item.format==='written'||(item.format==='fill-in'&&!fillInChoices[item.id]))).map(item=>({...item,reference:reference(item)}));
