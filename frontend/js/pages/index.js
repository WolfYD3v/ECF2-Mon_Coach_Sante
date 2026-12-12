import { tryInitHeader } from "../compenents/header.js";
import { loadHTML } from "../utils/load_html.js";
import { authRequest } from "../utils/api.js";
import { uploadRecordsFromLocalStorage } from "../utils/sync_local_storage.js";

let lastIMCsCalculatedContainer = document.getElementById("last-imcs-calculated-container");
let seeAllCalculatedIMCsBtn = document.getElementById("see-all-calculated-imcs-btn");
let lastImcsCalculatedMenu = document.getElementById("last-imcs-calculated-menu");
let healthScoreBarFilling = document.getElementById("health-score-bar-filling");
let lastImcsCalculatedH3 = document.getElementById("last-imcs-calculated-h3");
let currentHealthScore = document.getElementById("current-health-score");

async function clearCacheStorage() {
  if (!("caches" in window)) return;
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames.map((name) => caches.delete(name)));
}

async function init() {
    await uploadRecordsFromLocalStorage();
    await clearCacheStorage();
    await Promise.all([
        loadHTML("compenents/header.html", "header-container"),
    ]);
    tryInitHeader();
}

await init();
await initRecords();

async function initRecords() {
    let data = await authRequest('/user/records');
    let allRecords = data.output;
    if (allRecords && allRecords.length > 0) {
        let records = [];
        let recordIdx = 0;
        while (records.length < 5) {
            records.push(allRecords[recordIdx++]);
            if (allRecords.length <= records.length) { break }
        }
        allRecords = [];
        createRecordElements(records);
        calculateHealthScore(records[0].imc);
    }
    else { noRecordsFound(); }
}

function createRecordElements(records) {
    records.forEach(record => {
        let recordElement = `
        <div class="imc-calclated-card lastest-imc-calclated-card">
            <div>
                <h3>${record.imc}</h3>
                <h5 id="imc-calclated-card-date-of-creation">${new Date().toDateString(record.recording_date)}</h5>
            </div>
            <h3>${record.comment || ''}</h3>
        </div>
        `;
        lastIMCsCalculatedContainer.insertAdjacentHTML("beforeend", recordElement);
    });
}

function noRecordsFound() {
    lastImcsCalculatedMenu.removeChild(lastImcsCalculatedH3);
    lastImcsCalculatedMenu.removeChild(seeAllCalculatedIMCsBtn);
    lastIMCsCalculatedContainer.insertAdjacentHTML("beforeend", '<h3 id="no-calculated-imc-found-h3">Aucuns IMC calculés trouvés, veuillez calculer votre premier IMC pour afficher un premier résultat</h3>');
}

function calculateHealthScore(imc) {
    let healthScore = 0;

    // Calculate the health score (0 to 100 as the answer)
    let imcOpt = 21.75;
    let sigma = imc < imcOpt ? 4.2 : 7.0;
    let score = 100 * Math.exp(-Math.pow(imc - imcOpt, 2) / (2 * Math.pow(sigma, 2)));
    healthScore = Math.round(score);

    // Force update the width of the "healthScoreBarFilling" div with "healthScore%" (width: 0% to 100% !important)
    healthScoreBarFilling.style.setProperty("width", `${healthScore}%`, "important");
    currentHealthScore.innerText = String(healthScore * 9);
}
