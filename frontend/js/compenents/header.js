import { authRequest } from "../utils/api.js";

let headerBurgerMenu;
let toggleheaderBurgerMenuBtn;
let visible = true;

export function tryInitHeader() {
    headerBurgerMenu = document.getElementById("header-mobile-burger-menu");
    toggleheaderBurgerMenuBtn = document.getElementById("header-toggle-burger-menu-mobile-btn");
    if (toggleheaderBurgerMenuBtn && headerBurgerMenu) {
        toggleheaderBurgerMenuBtn.addEventListener("click", toggleHeaderBurgerMenu);
        document.querySelectorAll(".header-erase-data-btn").forEach(headerEraseDataBtn => {
            headerEraseDataBtn.addEventListener("click", async() => {
                await authRequest(`/users`, {
                    method: 'DELETE',
                });
                window.location.href = '/login_page.html';
            });
        });
        toggleHeaderBurgerMenu();
    }
}

function toggleHeaderBurgerMenu() {
    visible = !visible;
    visible ? headerBurgerMenu.style.display = "block" : headerBurgerMenu.style.display = "none";
}
