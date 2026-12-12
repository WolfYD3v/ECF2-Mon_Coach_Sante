import { tryInitHeader } from "../compenents/header.js";
import { loadHTML } from "../utils/load_html.js";
import { authRequest } from "../utils/api.js";
import { uploadRecordsFromLocalStorage } from "../utils/sync_local_storage.js";

let lastIMCsCalculatedContainer = document.getElementById("last-imcs-calculated-container");
let seeAllCalculatedIMCsBtn = document.getElementById("see-all-calculated-imcs-btn");
let lastImcsCalculatedMenu = document.getElementById("last-imcs-calculated-menu");
let lastImcsCalculatedH3 = document.getElementById("last-imcs-calculated-h3");
let greetingUser = document.getElementById("greeting-user");

async function clearCacheStorage() {
  if (!("caches" in window)) return;
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames.map((name) => caches.delete(name)));
}

async function init() {
    await showUserInfos();
    await uploadRecordsFromLocalStorage();
    await clearCacheStorage();
    await Promise.all([loadHTML("compenents/header.html", "header-container")]);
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

async function showUserInfos() {
    let res = await authRequest('/user');
    let data = res.output[0];
    if (data) {
        console.log(data);
        greetingUser.innerText = `Bonjour, ${data.pseudonyme} !`;
    }
}
