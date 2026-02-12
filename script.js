// DOM 요소 가져오기
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weatherInfo = document.getElementById('weatherInfo');

// 날씨 정보 표시 요소들
const locationName = document.getElementById('locationName');
const locationCountry = document.getElementById('locationCountry');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const condition = document.getElementById('condition');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const uvIndex = document.getElementById('uvIndex');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');
const lastUpdated = document.getElementById('lastUpdated');

// API 기본 URL
const API_BASE_URL = 'https://api.weatherapi.com/v1';

// 기본 API 키 (사용자가 제공한 키)
const DEFAULT_API_KEY = '01afd6c722b4411880b63805261202';

// 페이지 로드 시 이벤트 설정
window.addEventListener('DOMContentLoaded', () => {
    // 엔터 키로 검색
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchWeather();
        }
    });
});

// 검색 버튼 클릭 이벤트
searchBtn.addEventListener('click', searchWeather);

// 날씨 검색 함수
async function searchWeather() {
    const city = cityInput.value.trim();
    const apiKey = DEFAULT_API_KEY;
    
    // 입력 검증
    if (!city) {
        showError('도시명을 입력해주세요.');
        return;
    }
    
    // 로딩 표시
    showLoading();
    hideError();
    hideWeatherInfo();
    
    try {
        // WeatherAPI.com API 호출
        const url = `${API_BASE_URL}/current.json?key=${apiKey}&q=${encodeURIComponent(city)}&lang=ko`;
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `HTTP 오류: ${response.status}`);
        }
        
        const data = await response.json();
        displayWeather(data);
        
    } catch (err) {
        showError(`날씨 정보를 가져오는 중 오류가 발생했습니다: ${err.message}`);
    } finally {
        hideLoading();
    }
}

// 날씨 정보 표시 함수
function displayWeather(data) {
    const { location, current } = data;
    
    // 위치 정보
    locationName.textContent = location.name;
    locationCountry.textContent = `${location.country}${location.region ? ', ' + location.region : ''}`;
    
    // 날씨 아이콘
    weatherIcon.src = current.condition.icon;
    weatherIcon.alt = current.condition.text;
    
    // 온도 및 상태
    temperature.textContent = Math.round(current.temp_c);
    condition.textContent = current.condition.text;
    
    // 상세 정보
    feelsLike.textContent = `${Math.round(current.feelslike_c)}°C`;
    humidity.textContent = `${current.humidity}%`;
    windSpeed.textContent = `${current.wind_kph} km/h`;
    pressure.textContent = `${current.pressure_mb} mb`;
    visibility.textContent = `${current.vis_km} km`;
    uvIndex.textContent = current.uv;
    
    // 일출/일몰 (Astronomy API 필요 - 현재 API로는 제공되지 않음)
    // 대신 마지막 업데이트 시간 표시
    sunrise.textContent = '정보 없음';
    sunset.textContent = '정보 없음';
    
    // 마지막 업데이트 시간
    const updateTime = new Date(location.localtime);
    lastUpdated.textContent = updateTime.toLocaleString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // 일출/일몰 정보를 가져오기 위한 별도 API 호출
    fetchAstronomyData(location.name, DEFAULT_API_KEY);
    
    // 날씨 정보 표시
    showWeatherInfo();
}

// 일출/일몰 정보 가져오기
async function fetchAstronomyData(city, apiKey) {
    try {
        const url = `${API_BASE_URL}/astronomy.json?key=${apiKey}&q=${encodeURIComponent(city)}`;
        const response = await fetch(url);
        
        if (response.ok) {
            const data = await response.json();
            const { astronomy } = data;
            const { astro } = astronomy;
            
            sunrise.textContent = astro.sunrise;
            sunset.textContent = astro.sunset;
        }
    } catch (err) {
        // 일출/일몰 정보가 없어도 계속 진행
        console.log('일출/일몰 정보를 가져올 수 없습니다:', err);
    }
}

// UI 표시/숨김 함수들
function showLoading() {
    loading.classList.remove('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError(message) {
    error.textContent = message;
    error.classList.remove('hidden');
}

function hideError() {
    error.classList.add('hidden');
}

function showWeatherInfo() {
    weatherInfo.classList.remove('hidden');
}

function hideWeatherInfo() {
    weatherInfo.classList.add('hidden');
}
