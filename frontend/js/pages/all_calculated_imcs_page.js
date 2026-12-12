import { tryInitHeader } from "../compenents/header.js";
import { loadHTML } from "../utils/load_html.js";
import { authRequest } from "../utils/api.js";
import { uploadRecordsFromLocalStorage } from "../utils/sync_local_storage.js";



let allCalculatedIMCsContainer = document.getElementById("all-calculated-imcs-container");

let currentImcStat = document.getElementById('current-imc-stat');
let currentCategoryStat = document.getElementById('current-category-stat');
let minWeightStat = document.getElementById('min-weight-stat');
let maxWeightStat = document.getElementById('max-weight-stat');
let averageWeightStat = document.getElementById('average-weight-stat');
let evolutionStat = document.getElementById('evolution-stat');

const DATE = new Date();

async function init() {
    await uploadRecordsFromLocalStorage();
    await Promise.all([loadHTML("compenents/header.html", "header-container")]);
    tryInitHeader();
}

await init();
initRecords();
async function initRecords() {
    let data = await authRequest('/user/records');
    console.log(data);
    let records = data.output;
    if (records && records.length > 0) {
        console.log(records);
        createRecordElements(records);
        await updateStats(records);
    }
    else { noRecordsFound(); }
}

function createRecordElements(records) {
    records.forEach(record => {
        let recordElement = `
        <div class="calculated-imc-card-container">
            <div class="imc-calclated-card lastest-imc-calclated-card">
                <div>
                    <h3>${record.imc}</h3>
                    <h5 id="imc-calclated-card-date-of-creation">${DATE.toDateString(record.recording_date)}</h5>
                </div>
                <h3>${record.comment || ''}</h3>
            </div>
            <a class="button delete-record-btn">🗑</a>
        </div>
        `;
        allCalculatedIMCsContainer.insertAdjacentHTML("beforeend", recordElement);
    });

    let deleteRecordButtons = document.querySelectorAll('.delete-record-btn');
    deleteRecordButtons.forEach((button, idx) => {
        button.addEventListener('click', async() => {
            console.log(records[idx].id);
            await authRequest(`/record?record_id=${records[idx].id}`, {
                method: 'DELETE',
            });
            button.parentElement.remove();
            window.location.reload();
        });
    })
}

function noRecordsFound() {
    allCalculatedIMCsContainer.insertAdjacentHTML("beforeend", `
        <h3 id="no-calculated-imc-found-h3">Aucuns IMC calculés trouvés, veuillez calculer votre premier IMC pour afficher un premier résultat</h3>
    `);
}

async function updateStats(records) {
    if (records[0]) {
        currentImcStat.innerText = records[0].imc;
        currentCategoryStat.innerText = records[0].comment || '';
        let weightStats = getWeightStats(records);
        minWeightStat.innerText = String(weightStats.min);
        maxWeightStat.innerText = String(weightStats.max);
        averageWeightStat.innerText = String(weightStats.avg);
        evolutionStat.innerHTML = await calculateEvolution(records);
    }
}

function getWeightStats(records) {
    let minWeight = 999.9;
    let maxWeight = 0.0;
    let totalWeight = 0.0;
    records.forEach(record => {
        totalWeight += record.weight;
        if (record.weight < minWeight) { minWeight = record.weight; }
        if (record.weight > maxWeight) { maxWeight = record.weight; }
    });

    return { min: minWeight, max: maxWeight, avg: totalWeight / records.length }
}

async function calculateEvolution(records) {
    if (records.length < 2) { return '' }
    let evolutionArgs = '';

    let weightDiff = Math.round(Math.abs(records[1].weight - records[0].weight));
    if (weightDiff >= 0) { evolutionArgs += `<li>${weightDiff} kg de perdu</li>`; }
    else { evolutionArgs += `<li>${weightDiff} kg de gagné</li>`; }

    let imcDiff = Math.round(Math.abs(records[1].imc - records[0].imc));
    if (imcDiff >= 0) { evolutionArgs += `<li>imc diminué de ${imcDiff}</li>`; }
    else { evolutionArgs += `<li>imc augmenté de ${imcDiff}</li>`; }
    
    let heightDiff = Math.round(Math.abs(records[1].height - records[0].height));
    if (heightDiff >= 0) { evolutionArgs += `<li>taille augmentée de ${heightDiff}m</li>`; }
    else { evolutionArgs += `<li>taille diminuée de ${heightDiff}m</li>`; }
    evolutionArgs += await setUserHeightEvolution(records[0]);

    return `<ul>${evolutionArgs}</ul>`;
}

async function setUserHeightEvolution(latestRecord) { 
    let res = await authRequest('/user');
    console.log(res);
    let data = res.output[0];
    if (data.reference_size) {
        console.log(data.height);
        let heightDiff = Math.round(Math.abs(latestRecord.height - data.reference_size));
        return `<li>${heightDiff >= 0 ? 'plus' : 'moins'} ${heightDiff}m par rapport à la taille de référence (${data.reference_size}m)</li>`
    }
    
    return ''
}
