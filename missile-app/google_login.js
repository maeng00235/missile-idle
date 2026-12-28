// 구글 로그인과 계정 저장. 여기 적힌 값은 공개되어도 되는 웹 앱 식별 정보다(접근은 Firestore 규칙이 막는다)
import {initializeApp} from 'firebase/app';
import {getAuth,onAuthStateChanged,signInWithPopup,signInWithCredential,GoogleAuthProvider,signOut,connectAuthEmulator} from 'firebase/auth';
import {getFirestore,doc,getDoc,setDoc,deleteDoc,connectFirestoreEmulator} from 'firebase/firestore/lite';
const app=initializeApp({apiKey:'AIzaSyBTqCGkVDHvzzYmnN0FzkwW5fSSHikRJKw',authDomain:'missile-idle.firebaseapp.com',projectId:'missile-idle',appId:'1:618481083901:web:310a4dfa2c55ff626a2594'});
const auth=getAuth(app),db=getFirestore(app);auth.languageCode='ko';
const T=location.hostname==='localhost'&&window.__EMU;if(T){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8080)}
const fix=p=>p.catch(e=>{throw{code:e&&e.code==='permission-denied'?'invalid_argument':(e&&e.code)||'unavailable'}});
window.MissileCloud={
 onUser:f=>onAuthStateChanged(auth,u=>f(u&&{id:u.uid,email:u.email||''})),
 login:()=>T?signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify(window.__EMU))):signInWithPopup(auth,new GoogleAuthProvider()),
 logout:()=>signOut(auth),
 ref:id=>{const r=doc(db,'saves',id);return{get:()=>fix(getDoc(r).then(s=>({exists:s.exists(),data:()=>s.data()}))),set:d=>fix(setDoc(r,d)),del:()=>fix(deleteDoc(r))}}};
