// AUTH GUARD - blocks access if not logged in
const session =
    JSON.parse(localStorage.getItem("smartKanbanUser")) ||
    JSON.parse(sessionStorage.getItem("smartKanbanUser"));

if (!session) {
    window.location.replace("login.html");
}