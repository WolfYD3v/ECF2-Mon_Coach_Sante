import { tokenManager } from "../utils/token_manager.js";
import { authRequest } from '../utils/api.js';

let headerBurgerMenu;
let toggleheaderBurgerMenuBtn;
let visible = true;

export async function tryInitHeader() {
    headerBurgerMenu = document.getElementById("header-mobile-burger-menu");
    toggleheaderBurgerMenuBtn = document.getElementById("header-toggle-burger-menu-mobile-btn");
    if (toggleheaderBurgerMenuBtn && headerBurgerMenu) {
        toggleheaderBurgerMenuBtn.addEventListener("click", toggleHeaderBurgerMenu);
        document.querySelectorAll(".header-delete-account-btn").forEach(headerDeleteAccountBtn => {
            headerDeleteAccountBtn.addEventListener("click", async() => {
                await authRequest(`/users`, { method: 'DELETE' });
                tokenManager.clearAllTokens();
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
