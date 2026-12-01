//SELECT ELEMENTS

const themeToggle = document.getElementById("themeToggle");
const logoutBtn = document.getElementById("logout");
const saveBtn = document.querySelector(".modal-footer .btn-success");

// Task inputs

const titleInput = document.getElementById("taskTitle");
const descriptionInput = document.getElementById("taskDescription");
const priorityInput = document.getElementById("taskPriority");
const dateInput = document.getElementById("taskDate");
const labelsInput = document.getElementById("taskLabels");
const assigneeInput = document.getElementById("taskAssignee");
const attachmentInput = document.getElementById("taskAttachment");
const timeInput = document.getElementById("taskTime");

// Columns
const todo = document.getElementById("todo");
const progress = document.getElementById("progress");
const review = document.getElementById("review");
const done = document.getElementById("done");

// Search
const searchInput = document.querySelector(".task-tools input");

// Filter
const filterPriority =document.querySelectorAll(".task-tools select")[0];

// Sort
const sortSelect =document.querySelectorAll(".task-tools select")[1];

// DEBOUNCE HELPER
function debounce(fn, delay=300){
    let timer;
    return function(...args){
        clearTimeout(timer);
        timer = setTimeout(()=> fn.apply(this,args), delay);
    };
}
// TOAST NOTIFICATION
function showToast(message="Task Saved"){
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "custom-toast";
    toast.innerText = message;
    container.appendChild(toast);

    setTimeout(()=>{
        toast.remove();
    }, 3000);
}
// NOTIFICATION MANAGER
class NotificationManager{
    static requestPermission(){
        if("Notification" in window && Notification.permission !== "granted"){
            Notification.requestPermission();
        }
    }
    static notify(title, body){
        if("Notification" in window && Notification.permission === "granted"){
            new Notification(title, { body });
        } else {
            console.log(`🔔 ${title}: ${body}`);
        }
    }
}
function checkOverdueTasks(){
    let today = new Date();
    today.setHours(0,0,0,0);

    tasks.forEach(task=>{
        if(task.date && task.status !== "done"){
            let dueDate = new Date(task.date);
            dueDate.setHours(0,0,0,0);
            if(dueDate < today){
                NotificationManager.notify("Task Overdue", `"${task.title}" is overdue!`);
            }
        }
    });
}
// Storage Manager Class
class StorageManager {
    static getTasks() {
        return JSON.parse(localStorage.getItem("tasks")) || [];
    }
    static saveTasks(tasks) {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }
}

// Tasks Array
let tasks = [];

// Load Tasks
function loadTasks() {
    tasks = StorageManager.getTasks();
}

const priorityMap=new Map([
["High","🔴"],
["Medium","🟡"],
["Low","🟢"]
]);

//DISPLAY TASKS
function displayTasks(){
todo.innerHTML="";
progress.innerHTML="";
review.innerHTML="";
done.innerHTML="";

tasks.forEach(task=>{
let card=document.createElement("div");
card.className="task";
card.draggable=true;
card.innerHTML=`
<h6>${task.title}</h6>
<p>${task.description}</p>
<span class="badge bg-danger">
${priorityMap.get(task.priority)}
${task.priority}
</span>
<br><br>
<small>
📅 ${task.date}
</small>
<br>
<small>
🏷️ ${task.labels}
</small>
<br>
<small>
👤 ${task.assignee}
</small>
<br>
<small>
⏱️ ${task.time}
</small>
<div class="mt-3 d-flex gap-2">
<button class="btn btn-light btn-sm edit-btn">
<i class="bi bi-pencil"></i>
</button>
<button class="btn btn-danger btn-sm delete-btn">
<i class="bi bi-trash"></i>
</button>
</div>
`;

// EDIT
card.querySelector(".edit-btn").addEventListener("click",()=>{
let newTitle = prompt("Edit Title", task?.title);
let newDescription = prompt("Edit Description", task?.description);
if(newTitle === null || newDescription === null) return; // cancelled

let index = tasks.findIndex(t => t.id === task.id);
tasks[index] = { ...task, title: newTitle, description: newDescription };
saveTasks();
displayTasks();
});


//DELETE

// card.querySelector(".delete-btn").addEventListener("click",()=>{
// let confirmDelete =confirm("Delete this task?");
// if(confirmDelete){
// tasks =tasks.filter(item=>item.id!==task.id);
// saveTasks();
// displayTasks();
// }
// });
card.querySelector(".delete-btn").addEventListener("click",()=>{
let confirmDelete =confirm("Delete this task?");
if(confirmDelete){
tasks =tasks.filter(item=>item.id!==task.id);
saveTasks();
displayTasks();
NotificationManager.notify("Task Deleted", `"${task.title}" was removed.`);
}
});

// DRAG START

card.addEventListener("dragstart",()=>{
localStorage.setItem("dragTask",task.id);
});

// APPEND

if(task.status==="todo")
todo.appendChild(card);
else if(task.status==="progress")
progress.appendChild(card);
else if(task.status==="review")
review.appendChild(card);
else
done.appendChild(card);
});
updateStats();
}

// ADD TASK 
class Task{
constructor(
title,
description,
priority,
date,
labels,
assignee,
attachment,
time
){
this.id=Date.now();
this.title=title;
this.description=description;
this.priority=priority;
this.date=date;
this.labels=labels;
this.assignee=assignee;
this.attachment=attachment;
this.time=time;
this.status="todo";
this.createdAt=new Date();
}
}

saveBtn.addEventListener("click",()=>{
    NotificationManager.requestPermission();
let task = new Task(
titleInput.value,
descriptionInput.value,
priorityInput.value,
dateInput.value,
[...new Set(labelsInput.value.split(","))].join(","),
assigneeInput.value,
attachmentInput.value,
timeInput.value
);

if(task.title===""){
alert("Enter Task Title");
return;
}
tasks.push(task);
saveTasks();
displayTasks();
NotificationManager.notify("Task Created", `"${task.title}" was added.`);

// Clear form fields
titleInput.value="";
descriptionInput.value="";
priorityInput.value="High";
dateInput.value="";
labelsInput.value="";
assigneeInput.value="";
attachmentInput.value="";
timeInput.value="";

// Close modal
document.querySelector(".btn-close").click();
});

//SAVE FUNCTION 
function saveTasks(){
StorageManager.saveTasks(tasks);
}

// DRAG DROP
const columns=[todo,progress,review,done];
columns.forEach(column=>{
    column.addEventListener("dragover",(e)=>{
        e.preventDefault();
    });
    column.addEventListener("drop",()=>{
    let id =localStorage.getItem("dragTask");
    tasks.forEach(task=>{if(task.id==id){
        task.status=column.id;
        if(column.id==="done"){
            task.completedAt = new Date(); // stamp completion time
            NotificationManager.notify("Task Completed 🎉", `"${task.title}" is done!`);
        }
    }});
    saveTasks();
    displayTasks();
});
});
//
function getWeekRange(){
    let now = new Date();
    let day = now.getDay(); // 0=Sun,1=Mon,...6=Sat
    let diffToMonday = (day === 0) ? -6 : 1 - day;
    let monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    monday.setHours(0,0,0,0);
    let sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23,59,59,999);
    return { monday, sunday };
}

//  SEARCH

searchInput.addEventListener("keyup", debounce(()=>{
let value =searchInput.value.toLowerCase();
document.querySelectorAll(".task").forEach(card=>{
card.style.display =card.innerText.toLowerCase().includes(value)?"block":"none";
});
},300));

// FILTER
filterPriority.addEventListener("change",()=>{
let value =filterPriority.value;
document.querySelectorAll(".task").forEach(card=>{
if(
value==="Filter Priority" ||card.innerText.includes(value)
)
card.style.display="block";
else
card.style.display="none";
});
});

//  SORT 
sortSelect.addEventListener("change",()=>{
let value =sortSelect.value;
if(value==="Newest"){
tasks.sort((a,b)=>b.id-a.id);
}
else if(value==="Oldest"){
tasks.sort((a,b)=>a.id-b.id);
}
else if(value==="Due Date"){
tasks.sort((a,b)=>new Date(a.date)-new Date(b.date));
}
displayTasks();
});

// DARK MODE
themeToggle.addEventListener("click",()=>{document.body.classList.toggle("dark");});

function updateStats(){
    let taskTitles = tasks.map(task => task.title);
console.log(taskTitles);
    
    let completed=tasks.reduce((count,task)=>{
    return task.status==="done"?count+1:count;
},0);
    let pending=tasks.reduce((count,task)=>{
    return task.status!=="done"?count+1:count;
},0);
    let high=tasks.reduce((count,task)=>{
        return task.priority==="High"?count+1:count;
},0);

    // Dashboard cards
    document.getElementById("totalTasks").innerText = tasks.length;
    document.getElementById("completedTasks").innerText = completed;
    document.getElementById("pendingTasks").innerText = pending;
    document.getElementById("highTasks").innerText = high;
    // Analytics cards
    document.getElementById("analyticsTotal").innerText = tasks.length;
    document.getElementById("analyticsCompleted").innerText = completed;
    document.getElementById("analyticsPending").innerText = pending;
    // ================= PIE CHART =================

let total = tasks.length;

let progress = tasks.filter(
    t => t.status === "progress"
).length;

let todo = tasks.filter(
    t => t.status === "todo" || t.status === "review"
).length;

let donePercent = total ? (completed / total) * 100 : 0;
let progressPercent = total ? (progress / total) * 100 : 0;
let todoPercent = total ? (todo / total) * 100 : 0;

// Update Pie Chart
const pie = document.querySelector(".pie-chart");

if (pie) {
    pie.style.background = `
    conic-gradient(
        #198754 0% ${donePercent}%,
        #ffc107 ${donePercent}% ${donePercent + progressPercent}%,
        #dc3545 ${donePercent + progressPercent}% 100%
    )`;
}

// Update Percentage Text
const pieText = document.getElementById("piePercentage");

if (pieText) {
    pieText.innerText = Math.round(donePercent) + "%";
}

//BAR CHART
//WEEKLY PERFORMANCE (real data)
    const bars = document.querySelectorAll(".bar");
    if (bars.length >= 7) {
        let weeklyCounts = [0,0,0,0,0,0,0]; // index 0=Mon ... 6=Sun
        let { monday, sunday } = getWeekRange();

        tasks.forEach(task => {
            if (task.status === "done" && task.completedAt) {
                let completedDate = new Date(task.completedAt);
                if (completedDate >= monday && completedDate <= sunday) {
                    let dayIndex = (completedDate.getDay() + 6) % 7; // shift so Mon=0
                    weeklyCounts[dayIndex]++;
                }
            }
        });

        let maxCount = Math.max(...weeklyCounts, 1); // avoid divide-by-zero
        bars.forEach((bar, i) => {
            let percent = (weeklyCounts[i] / maxCount) * 100;
            bar.style.setProperty("--height", (percent || 5) + "%");
        });
    }
    
}
// LOGOUT
logoutBtn.addEventListener("click",()=>{
if(confirm("Logout?")){
    localStorage.removeItem("smartKanbanUser");
    sessionStorage.removeItem("smartKanbanUser");
    window.location.replace("login.html");
}
});

// SIDEBAR NAVIGATION

const sidebarLinks = document.querySelectorAll(".sidebar-link");
const pages = document.querySelectorAll(".page");
sidebarLinks.forEach(link => {
    link.addEventListener("click", () => {
        // If it is My Boards, only scroll
        if(link.innerText.includes("My Boards")){
            goToBoards();
            return;
        }
        // Active menu change
        sidebarLinks.forEach(item=>{
            item.classList.remove("active");
        });
        link.classList.add("active");
        // Hide pages
        pages.forEach(page=>{
            page.classList.add("d-none");
        });
        // Show selected page
        let pageName = link.dataset.page;
        if(pageName){
            document.getElementById(pageName)
            .classList.remove("d-none");
        }
    });
});


// Scroll to Kanban
function goToBoards(){
    document.getElementById("kanban-board")
    .scrollIntoView({
        behavior:"smooth",
        block:"start"
    });
}
const calendarBtn = document.getElementById("calendarBtn");
const calendarBox = document.getElementById("calendarBox");

calendarBtn.addEventListener("click",()=>{

    // Keep mini calendar visible
    calendarBox.style.display = "block";

    // Hide all pages
    document.querySelectorAll(".page").forEach(page=>{
        page.classList.add("d-none");
    });

    // Show Calendar Page
    document.getElementById("calendarPage").classList.remove("d-none");

});

const monthYear=document.getElementById("monthYear");
const calendarBody=document.getElementById("calendarBody");
let current=new Date();
function renderCalendar(){
    calendarBody.innerHTML="";
    let year=current.getFullYear();
    let month=current.getMonth();
    monthYear.innerHTML=current.toLocaleString("default",{
        month:"long",
        year:"numeric"
    });
    let firstDay=new Date(year,month,1).getDay();
    let totalDays=new Date(year,month+1,0).getDate();
    let date=1;
    for(let i=0;i<6;i++){
        let row=document.createElement("tr");
        for(let j=0;j<7;j++){
            let cell=document.createElement("td");
            if(i===0 && j<firstDay){
                cell.innerHTML="";
            }
            else if(date>totalDays){
                cell.innerHTML="";
            }
            else{
                cell.innerHTML=date;
                let today=new Date();
                if(
                    date===today.getDate() &&
                    month===today.getMonth() &&
                    year===today.getFullYear()
                ){
                    cell.classList.add("today");
                }
                date++;
            }
            row.appendChild(cell);
        }
        calendarBody.appendChild(row);
    }
}
document.getElementById("prevMonth").onclick=()=>{
    current.setMonth(current.getMonth()-1);
    renderCalendar();
}
document.getElementById("nextMonth").onclick=()=>{
    current.setMonth(current.getMonth()+1);
    renderCalendar();
}
window.addEventListener("DOMContentLoaded", () => {
    loadTasks();
    renderCalendar();
    displayTasks();
    checkOverdueTasks();
});
const pageMonthYear = document.getElementById("pageMonthYear");
const pageCalendarBody = document.getElementById("pageCalendarBody");

let pageCurrent = new Date();

function renderPageCalendar(){

    // Same logic as renderCalendar()

}
// FIRST LOAD
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

menuBtn.addEventListener("click", () => {
    console.log("Clicked");
    sidebar.classList.toggle("show");
});
