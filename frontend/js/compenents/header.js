import { authRequest } from "../utils/api.js";
import { tokenManager } from "../utils/token_manager.js";

let headerBurgerMenu;
let toggleheaderBurgerMenuBtn;
let visible = true;

export async function tryInitHeader() {
    await showUserInfos();
    headerBurgerMenu = document.getElementById("header-mobile-burger-menu");
    toggleheaderBurgerMenuBtn = document.getElementById("header-toggle-burger-menu-mobile-btn");
    if (toggleheaderBurgerMenuBtn && headerBurgerMenu) {
        toggleheaderBurgerMenuBtn.addEventListener("click", toggleHeaderBurgerMenu);
        document.querySelectorAll(".header-delete-account-btn").forEach(headerDeleteAccountBtn => {
            headerDeleteAccountBtn.addEventListener("click", async() => {
                tokenManager.clearAllTokens();
                await authRequest(`/users`, { method: 'DELETE' });
                window.location.href = '/login_page.html';
            });
        });
        document.querySelectorAll(".header-logout-btn").forEach(headerLogoutBtn => {
            headerLogoutBtn.addEventListener("click", async() => {
                tokenManager.clearAllTokens();
                window.location.href = '/login_page.html';
            });
        });
        toggleHeaderBurgerMenu();
    }
}

function toggleHeaderBurgerMenu() {
    visible = !visible;
    visible ? headerBurgerMenu.style.display = "flex" : headerBurgerMenu.style.display = "none";
}

async function showUserInfos() {
    let data = await authRequest('/user');
    console.log(data.output[0]);
}
