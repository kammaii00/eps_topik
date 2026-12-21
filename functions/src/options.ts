// 모든 함수 공통 설정. 각 파일이 맨 먼저 import 해서 함수 정의 전에 적용되게 한다.
import { initializeApp, getApps } from 'firebase-admin/app';
import { setGlobalOptions } from 'firebase-functions/v2';

if (!getApps().length) initializeApp();
// 캄보디아와 가까운 싱가포르 리전. Firestore 도 같은 리전에 만들어야 트리거가 동작한다.
setGlobalOptions({ region: 'asia-southeast1', maxInstances: 10 });
