// 미리 정의한 5개 버스 정류장 이름 및 ID (확인 후 실제 이름으로 변경 가능)
const busStations = [
  { id: "5702", name: "정류장 5702" },
  { id: "5703", name: "정류장 5703" },
  { id: "5698", name: "정류장 5698" },
  { id: "5699", name: "정류장 5699" },
  { id: "5811", name: "정류장 5811" }
];

const busListDiv = document.getElementById("busList");

// 서버리스 함수 호출 및 도착정보 표시 함수
async function loadBusArrivalInfo() {
  busListDiv.innerHTML = "버스 도착정보를 불러오는 중입니다...";

  try {
    // 서버리스 함수 URL에 정류장 id들을 , 로 묶어 보냄
    const stationIdsQuery = busStations.map(s => s.id).join(",");
    const response = await fetch(`/api/busArrival?stationId=${stationIdsQuery}`);

    if (!response.ok) throw new Error("서버에서 도착정보를 받아오지 못했습니다.");

    const data = await response.json();

    if (data.error) {
      busListDiv.innerHTML = `오류: ${data.error}`;
      return;
    }

    // 도착정보 결과 렌더링
    renderBusInfo(data.results);
  } catch (error) {
    busListDiv.innerHTML = `오류 발생: ${error.message}`;
  }
}

// API 결과를 보기좋게 HTML로 변환
function renderBusInfo(results) {
  if (!results || results.length === 0) {
    busListDiv.innerHTML = "도착정보가 없습니다.";
    return;
  }

  // HTML 누적 빌드
  let html = "";
  results.forEach(station => {
    const stationInfo = busStations.find(s => s.id === station.stationId);
    const stationName = stationInfo ? stationInfo.name : station.stationId;

    html += `<div class="station"><h2>${stationName}</h2>`;

    if (!station.arrivals || station.arrivals.length === 0) {
      html += `<p>운행중인 버스가 없습니다.</p>`;
    } else {
      station.arrivals.forEach(bus => {
        // bus.route, bus.arrivalTime 예시 필드 이름, 실제 API 응답에 맞게 수정
        html += `<p class="busItem">버스 ${bus.route}번 - ${bus.arrivalTime}분 후 도착</p>`;
      });
    }

    html += `</div>`;
  });

  busListDiv.innerHTML = html;
}

// 초기 호출
loadBusArrivalInfo();
