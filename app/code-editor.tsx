import {useEffect,useRef} from 'react';
import {EditorState} from '@codemirror/state';
import {EditorView,keymap,lineNumbers,highlightActiveLine,highlightActiveLineGutter,drawSelection} from '@codemirror/view';
import {python} from '@codemirror/lang-python';
import {defaultKeymap,history,historyKeymap} from '@codemirror/commands';
import {syntaxHighlighting,HighlightStyle,bracketMatching} from '@codemirror/language';
import {tags} from '@lezer/highlight';

const codeColors=HighlightStyle.define([{tag:tags.comment,color:'#94ae96'},{tag:tags.keyword,color:'#c5a3ff'},{tag:[tags.string,tags.special(tags.string)],color:'#a6d9bc'},{tag:tags.number,color:'#efc28c'},{tag:tags.bool,color:'#efc28c'},{tag:tags.function(tags.variableName),color:'#9cbfff'},{tag:tags.operator,color:'#b8c8e3'}]);

export default function CodeEditor({value,onChange,onRun}:{value:string;onChange:(s:string)=>void;onRun:()=>void}){
 const host=useRef<HTMLDivElement>(null),view=useRef<EditorView|null>(null),change=useRef(onChange),run=useRef(onRun);
 change.current=onChange;run.current=onRun;
 useEffect(()=>{
  const editor=new EditorView({parent:host.current!,state:EditorState.create({doc:value,extensions:[lineNumbers(),highlightActiveLine(),highlightActiveLineGutter(),drawSelection(),history(),python(),bracketMatching(),syntaxHighlighting(codeColors),EditorView.lineWrapping,keymap.of([{key:'Mod-Enter',run:()=>{run.current();return true;}},...defaultKeymap,...historyKeymap]),EditorView.contentAttributes.of({'aria-label':'Python 코드 편집기','spellcheck':'false'}),EditorView.updateListener.of(update=>{if(update.docChanged)change.current(update.state.doc.toString());}),EditorView.theme({
   '&':{height:'100%',color:'#dae2f2',backgroundColor:'#202b28',fontSize:'14px'},'.cm-scroller':{fontFamily:'Consolas, "SFMono-Regular", monospace',lineHeight:'1.9',overflow:'auto'},'.cm-content':{padding:'20px 0',caretColor:'#a1b8ff'},'.cm-line':{padding:'0 20px 0 12px'},'.cm-gutters':{backgroundColor:'#202b28',color:'#718773',border:'none',paddingRight:'6px'},'.cm-activeLine,.cm-activeLineGutter':{backgroundColor:'#2b3830'},'&.cm-focused':{outline:'none'},'.cm-selectionBackground,&.cm-focused .cm-selectionBackground':{backgroundColor:'#435845!important'},'.cm-cursor':{borderLeftColor:'#bdd0ff'}
  },{dark:true})]})});view.current=editor;return()=>{editor.destroy();view.current=null};
 },[]);
 useEffect(()=>{const v=view.current;if(v&&v.state.doc.toString()!==value)v.dispatch({changes:{from:0,to:v.state.doc.length,insert:value}})},[value]);
 return <div className="studio-editor" ref={host}/>;
}


