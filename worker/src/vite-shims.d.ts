// 화면 쪽 모듈(추천 목표 · 문구)을 타입 검사할 때 따라오는 Vite 전용 가져오기 — Worker 실행 코드에는 들어가지 않는다 (타입 전용)
declare module "*.svg?raw" {
  const svg: string;
  export default svg;
}
