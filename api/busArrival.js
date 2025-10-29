import fetch from 'node-fetch';

const BUS_STOP_IDS = ["5702", "5703", "5698", "5699", "5811"];

export default async function handler(req, res) {
  // 쿼리에서 stationId 파라미터 받기
  const { stationId } = req.query;

  let stationIds = [];

  if (stationId) {
    stationIds = stationId.split(",").filter(id => BUS_STOP_IDS.includes(id));
    if (stationIds.length === 0) {
      res.status(400).json({ error: "유효하지 않은 stationId입니다." });
      return;
    }
  } else {
    stationIds = BUS_STOP_IDS;
  }

  // 공공데이터포털 API 키 (프로젝트 환경 변수로 등록 권장)
  const serviceKey = process.env.PUBLIC_DATA_API_KEY || "f4ff7f45bd32a4e96bfcadc2368344ef4b6f443350acaff6a1bc6bb3888a5795";

  let results = [];

  try {
    for (const id of stationIds) {
      // 공공데이터포털 버스 도착정보 API 예시 URL (실제 문서 참고하여 필요시 변경)
      const url = `https://apis.data.go.kr/6410000/busarrivalservice/getBusArrivalList?serviceKey=${serviceKey}&stationId=${id}&_type=json`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`API 요청 실패 (stationId: ${id}) - 상태코드: ${response.status}`);
      }

      const json = await response.json();
      // API 실제 응답 데이터 구조에 따라 아래 프로퍼티명 변경 필요
      // 여기서는 예시로 data가 배열로 있다고 가정
      const arrivals = json?.response?.body?.items || [];
      
      results.push({
        stationId: id,
        arrivals
      });
    }

    res.status(200).json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
