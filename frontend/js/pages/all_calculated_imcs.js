import { tryInitHeader } from "../compenents/header.js";
import { loadHTML } from "../load_html.js";
import { apiRequestSender } from "../api_request_sender.js";
import { authRequest } from "../utils/api.js";



let allCalculatedIMCsContainer = document.getElementById("all-calculated-imcs-container");

const DATE = new Date();

async function init() {
    await Promise.all([
        loadHTML("compenents/header.html", "header-container")
    ]);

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
    }
    else { noRecordsFound(); }
}

function createRecordElements(records) {
    records.forEach(record => {
        let recordElement = `
        <div class="imc-calclated-card lastest-imc-calclated-card">
            <div>
                <h3>${record.imc}</h3>
                <h5 id="imc-calclated-card-date-of-creation">${DATE.toDateString(record.recording_date)}</h5>
            </div>
            <h3>${record.comment || ''}</h3>
        </div>
        `;
        allCalculatedIMCsContainer.insertAdjacentHTML("beforeend", recordElement);
    });
}

function noRecordsFound() {
    allCalculatedIMCsContainer.insertAdjacentHTML("beforeend", `
        <h3 id="no-calculated-imc-found-h3">Aucuns IMC calculés trouvés, veuillez calculer votre premier IMC pour afficher un premier résultat</h3>
        <a href="calculate_imc.html" class="button">Calculer mon IMC</a>
    `);
}