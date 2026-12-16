const recentbtn = document.getElementById("recent-btn");
const dropdown = document.getElementById("arrow");
const sidebar = document.getElementById("sidebar");
const collapsed = document.getElementById("collapse");
recentbtn.addEventListener("click", () => {
    const recentchats = document.getElementById("recent-chats");
    recentchats.classList.toggle("deactivate");
    if (!recentchats.classList.contains("deactivate")) {
        dropdown.style.marginTop = "0px";
        dropdown.style.transform = "rotate(0deg)";

    } else {
        dropdown.style.marginTop = "7px";
        dropdown.style.transform = "rotate(-90deg)";
    }
});
// -----------Now the real code of the Context Begins ---------------------

const mainwindow = document.getElementById("main-window");
const sendbtn = document.getElementById("send");
const chatmessages = document.getElementById("chat-messages");
const input = document.getElementById("input-message");
const typing = document.getElementById("typing");
const think = document.getElementById("think");
const search = document.getElementById("search");

let isLoggedIn = false;
let conversationId = null;
let mode = "normal";
let editing = null;
let editingwrapper = null;

think.addEventListener("click", () => {
    think.classList.toggle("active");
    search.classList.remove("active");
    if (mode === "think") {
        mode = "normal";
    }
    else {
        mode = "think";
    }
});

search.addEventListener("click", () => {
    search.classList.toggle("active");
    think.classList.remove("active");
    if (mode === "search") {
        mode = "normal";
    }
    else {
        mode = "search";
    }
})

async function copyText(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }

        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.pointerEvents = "none";

        document.body.appendChild(textarea);
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);

        const copied = document.execCommand("copy");
        textarea.remove();

        if (!copied) {
            throw new Error("Copy command failed");
        }

        return true;
    }
    catch (error) {
        console.error("Copy failed:", error);
        return false;
    }
}

function addmessage(content, role) {
    const message = document.createElement("div");
    message.classList.add("chat-message");

    if (role === "user") {
        const userwrapper = document.createElement("div");
        const actions = document.createElement("div");
        actions.className = "actions";
        userwrapper.classList.add("user-wrapper");

        message.classList.add("user-message");
        message.textContent = content;

        addarea.classList.add("hidden");
        quick.classList.remove("open");

        const copybtn3 = document.createElement("button");
        copybtn3.className = "copy-btn3";
        copybtn3.innerHTML = '<i class="bi bi-copy"></i>';
        const editbtn = document.createElement("button");
        editbtn.className = "edit-btn";
        editbtn.innerHTML = '<i class="bi bi-pen"></i>';
        copybtn3.addEventListener("click", async () => {
            const copied = await copyText(content);

            if (copied) {
                copybtn3.innerHTML = '<i class="bi bi-check2"></i>';

                setTimeout(() => {
                    copybtn3.innerHTML = '<i class="bi bi-copy"></i>';
                }, 1500);
            }
        });
        editbtn.addEventListener("click", () => {
            input.value = content;
            resizeInput();
            input.focus();
            editing = true;
            editingwrapper = userwrapper;
        })
        userwrapper.appendChild(message);
        actions.appendChild(copybtn3);
        actions.appendChild(editbtn);
        userwrapper.appendChild(actions);
        chatmessages.appendChild(userwrapper);
        resizeInput();
    }
    else {
        message.classList.add("ai-message");

        const html = marked.parse(content);
        message.innerHTML = DOMPurify.sanitize(html);

        const copybtn2 = document.createElement("button");
        copybtn2.className = "copy-btn2";
        copybtn2.innerHTML = '<i class="bi bi-copy"></i>';

        copybtn2.addEventListener("click", async () => {
            const copied = await copyText(content);

            if (copied) {
                copybtn2.innerHTML = '<i class="bi bi-check2"></i>';

                setTimeout(() => {
                    copybtn2.innerHTML = '<i class="bi bi-copy"></i>';
                }, 1500);
            }
        });

        message.appendChild(copybtn2);
        chatmessages.appendChild(message);
        resizeInput();
    }

    chatmessages.scrollTop = chatmessages.scrollHeight;
}

async function createconversationId(message) {
    const create = await fetch(`${window.API_BASE_URL}/conversations/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            message: message
        })
    });
    const info = await create.json();
    if (create.status === 401) {
        return false;
    }
    if (!create.ok) {
        throw new Error(info.message || "Unable to fetch create conversation API");
    }

    conversationId = info.conversations.id;
    console.log("New conversation ID:", conversationId);
    return true;
}

async function send() {
    await authready;
    const usermessage = input.value;
    let aimessage = typing;
    if (usermessage === "") {
        return;
    }
    mainwindow.classList.add("activate");

    if (editing && editingwrapper) {
        let nextmessage = editingwrapper.nextElementSibling;
        while (nextmessage) {
            if (nextmessage.classList.contains("ai-message")) {
                nextmessage.remove();
                break;
            }
            const currentmessage = nextmessage;
            nextmessage = nextmessage.nextElementSibling;
            currentmessage.remove();
        }
        editingwrapper.remove();
        editing = null;
        editingwrapper = null;
    }
    addmessage(usermessage, "user");
    input.value = "";
    input.focus();
    typing.classList.remove("hidden");
    chatmessages.appendChild(typing);

    try {
        if (isLoggedIn && conversationId === null) {
            const created = await createconversationId(usermessage);
            if (created) {
                await conversations();
            }
            if (!created) {
                throw new Error("Unable to create conversation !")
            }
        }

        const response = await fetch(`${window.API_BASE_URL}/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: usermessage,
                mode: mode,
                conversationId: conversationId
            })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || data.message || "Unknown Error occured !");
        }
        if (data.reply === "") {
            throw new Error("AI returned an empty response !")
        }
        addmessage(data.reply, "assistant");
        typing.classList.add("hidden");
        typing.remove()
    }
    catch (error) {
        console.error("Groq API error: ", error)
        typing.classList.add("hidden");
        typing.remove()
        addmessage("An AI error occured ! Try again in just few minutes.", "ai-message");
    }

}
sendbtn.addEventListener("click", send);
input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        send();
    }
})
input.addEventListener("focus", () => {
    addarea.classList.remove("open");
    quick.classList.remove("open");
});

mainwindow.addEventListener("click", (event) => {
    if (
        !addarea.contains(event.target) &&
        !quick.contains(event.target) &&
        !addbtn.contains(event.target) &&
        !quickbtn.contains(event.target)
    ) {
        addarea.classList.remove("open");
        quick.classList.remove("open");
    }
});
const addbtn = document.getElementById("add");
const addarea = document.getElementById("add-area");
const quickbtn = document.getElementById("quick-btn");
const quick = document.getElementById("quickmessages");
addbtn.addEventListener("click", () => {
    addarea.classList.toggle("open");
    quick.classList.remove("open");
});
quickbtn.addEventListener("click", () => {

    quick.classList.toggle("open");
    addarea.classList.remove("open");
});

document.getElementById("copy-btn").addEventListener("click", () => {
    const messagee = input.value
    if (!messagee) {
        return
    }
    else {
        navigator.clipboard.writeText(messagee);
        addarea.classList.remove("open");
    }
});

const quickmessages = document.querySelectorAll(".quick");

quickmessages.forEach((quickmess) => {
    quickmess.addEventListener("click", () => {
        const mess = quickmess.dataset.message;
        input.value = mess;
        resizeInput();
        send();
    })
});

const enhancebtn = document.getElementById("enhance-btn");
enhancebtn.addEventListener("click", async () => {
    try {
        const prompt = input.value.trim();
        if (!prompt) {
            alert("Enter a prompt first");
            return;
        }
        enhancebtn.innerHTML = `
        <i class="bi bi-stars"></i>
        <p>Enhancing Prompt..</p>
        `
        enhancebtn.disabled = true
        const reply = await fetch(`${window.API_BASE_URL}/enhance`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                prompt: prompt
            })
        });
        const dataa = await reply.json();
        if (!reply.ok) {
            throw new Error(dataa.error || dataa.message || "Unknown Error occured !");
        }
        if (dataa.reply === "") {
            throw new Error("AI returned an empty response !")
        }
        input.value = dataa.reply;
    }
    catch (error) {
        console.error("Groq API error: ", error)
    }
    finally {
        enhancebtn.innerHTML = `
        <i class="bi bi-stars"></i>
        <p>Enhance Prompt</p>
        `
        enhancebtn.disabled = false;
    }
});


const downloadbtn = document.getElementById("download-btn");
function downloadpdf() {
    const text = input.value;
    const originalhtml = downloadbtn.innerHTML;
    if (!text.trim()) {
        alert("Enter the text to download !");
        return
    }
    else {
        try {
            downloadbtn.innerHTML = `
            <i class="bi bi-arrow-repeat"></i>
            <p>Downloading..</p>
            `
            downloadbtn.disabled = true;
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            doc.setFont("helvetica", "normal");
            doc.setFontSize(12);

            const margin = 15;
            const maxWidth = 180;

            const lines = doc.splitTextToSize(text, maxWidth);
            let y = margin;

            lines.forEach(line => {
                if (y > 280) {
                    doc.addPage();
                    y = margin;
                }
                doc.text(line, margin, y);

                y += 7;
            });
            doc.save("Context-Text-Document.pdf");
        }
        catch (error) {
            console.error("PDF error occured: ", error);
            alert("Unable to download PDF !");
        }
        finally {
            downloadbtn.innerHTML = originalhtml;
            downloadbtn.disabled = false;
        }
    }
}
downloadbtn.addEventListener("click", downloadpdf);

function resizeInput() {
    input.style.height = "40px";

    input.style.height =
        Math.min(input.scrollHeight, 250) + "px";

    input.style.overflowY =
        input.scrollHeight > 250 ? "auto" : "hidden";
}

input.addEventListener("input", resizeInput);

input.value = "";
resizeInput();
input.focus();

const accountactions = document.querySelector(".account-actions");
const register = document.getElementById("register");
const logout = document.getElementById("logout");
const login = document.getElementById("login");
const profilebtnn = document.getElementById("profile-btn");

function setcolor() {
    const colors = [
        "#2563EB",
        "#7C3AED",
        "#0891B2",
        "#059669",
        "#DB2777",
        "#EA580C",
        "#DC2626",
        "#4F46E5",
        "#0D9488",
        "#9333EA",
        "#CA8A04",
        "#64748B"
    ];

    const bg = Math.floor(Math.random() * colors.length);
    const selectedbg = colors[bg];

    localStorage.setItem("profilebg", selectedbg);
    document.getElementById("profile-img").style.backgroundColor = selectedbg;
}
async function getuser() {
    login.classList.remove("hidden");
    register.classList.remove("hidden");
    logout.classList.add("hidden");
    const profilename = document.getElementById("profile-username");
    const profiletext = document.getElementById("profile-text");

    profilename.textContent = "Loading...";
    profiletext.textContent = "..."
    try {
        const response = await fetch(`${window.API_BASE_URL}/me`, {
            method: "GET",
            credentials: "include"
        });
        const data = await response.json();
        const fetchedname = data.user?.name || "Guest Mode";
        console.log("ME API RESPONSE:", data);
        if (!response.ok) {
            throw new Error("Unable to fetch user !");
        }

        isLoggedIn = data.loggedin === true || data.logedin === true;
        console.log("Is logged in:", isLoggedIn);
        if (isLoggedIn) {
            login.classList.add("hidden");
            register.classList.add("hidden");
            logout.classList.remove("hidden");
            profilename.textContent = fetchedname;

            const name = fetchedname.trim().split(/\s+/);
            const initials = name.length > 1 ? name[0][0] + name[name.length - 1][0] : name[0][0];

            profiletext.textContent = initials;

            const savedcolor = localStorage.getItem("profilebg");
            document.getElementById("profile-img").style.backgroundColor = savedcolor || "#6366F1";
        }
        if (!isLoggedIn) {
            const img = document.getElementById("profile-img");
            login.classList.remove("hidden");
            register.classList.remove("hidden");
            logout.classList.add("hidden");
            profilename.textContent = "Guest Mode";
            profiletext.textContent = "G"
            img.style.backgroundColor = "#6366F1";
        }
    }
    catch (error) {
        console.log("Unable to fetch user: ", error);
        login.classList.remove("hidden");
        register.classList.remove("hidden");
        logout.classList.add("hidden");
        profilename.textContent = "Guest Mode";
        profiletext.textContent = "G"
    }
}

const authready = getuser();
profilebtnn.addEventListener("click", (event) => {
    event.stopPropagation();
    accountactions.classList.toggle("show");
});
document.addEventListener("click", (event) => {
    if (
        !accountactions.contains(event.target) &&
        !profilebtnn.contains(event.target)
    ) {
        accountactions.classList.remove("show");
    }
});

logout.addEventListener("click", async (req, res) => {
    try {
        const response = await fetch(`${window.API_BASE_URL}/logout`, {
            method: "POST",
            credentials: "include"
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }
        logout.classList.add("hidden");
        login.classList.remove("hidden");
        register.classList.remove("hidden");
        localStorage.removeItem("profilebg");
        accountactions.classList.remove("show");
        window.location.href = "/login";
    }
    catch (error) {
        console.log("Logout error: ", error);
    }
});

login.addEventListener("click", () => {
    window.location.href = "/login"
});
register.addEventListener("click", () => {
    window.location.href = "/register"
});


// Conversation System

async function loadmessages(id) {
    try {
        const response = await fetch(`${window.API_BASE_URL}/conversations/${id}/messages`, {
            method: "GET",
            credentials: "include"
        });

        const data = await response.json();

        if (!data.success) {
            console.log(data.message);
            return;
        }

        const chatmessages = document.querySelector("#chat-messages");

        chatmessages.innerHTML = "";

        data.result.forEach((message) => {
            if (message.role === "user") {
                addmessage(message.content, "user");
            }
            if (message.role === "assistant") {
                addmessage(message.content, "assistant");
            }
        });

        conversationId = id;
        mainwindow.classList.add("activate");
    }
    catch (error) {
        console.log("Messages fetching error:", error)
    }
}
async function conversations() {
    try {
        const response = await fetch(`${window.API_BASE_URL}/conversations`, {
            method: "GET",
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            console.log("Unable to load conversations:", data.message);
            return;
        }

        const recentChats = document.querySelector("#recent-chats");

        recentChats.innerHTML = "";

        data.conversations.forEach((conversation) => {
            const chat = document.createElement("button");

            chat.classList.add("recent-chats");
            chat.textContent = conversation.title;

            if (Number(conversation.id) === Number(conversationId)) {
                chat.classList.add("active");
            }

            chat.addEventListener("click", () => {
                document.querySelectorAll(".recent-chats").forEach(button => {
                    button.classList.remove("active");
                });

                chat.classList.add("active");
                loadmessages(conversation.id);
            });

            recentChats.appendChild(chat);

            console.log("Is logged in:", isLoggedIn);
            console.log("Conversations API data:", data);
        });

    } catch (error) {
        console.log("Conversation fetching error:", error);
    }
}
authready.then(() => {
    if (isLoggedIn) {
        conversations();
    }
});

document.getElementById("newchat-btn").addEventListener("click", () => {
    conversationId = null;
    document.getElementById("chat-messages").innerHTML = "";
    document.getElementById("input-message").value = "";
    mainwindow.classList.remove("activate");
    document.querySelectorAll(".recent-chats").forEach(button => {
        button.classList.remove("active");
    });
})

const explore = document.getElementById("explore-btn");
const codestudio = document.getElementById("code-studio-btn");
const aboutbtn = document.getElementById("about-btn");

aboutbtn.addEventListener("click", ()=>{
    window.location.href = "/about";
})
explore.addEventListener("click", () => {
    chatmessages.innerHTML = "";
    document.getElementById("hd").textContent = "Ready to build something amazing?"
});
codestudio.addEventListener("click", () => {
    chatmessages.innerHTML = "";
    document.getElementById("hd").textContent = "What would you like to discover today?";
});

// Responsive ness

const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const sidebarOverlay = document.getElementById("sidebar-overlay");

function toggleDesktopSidebar() {
    sidebar.classList.toggle("close");
    sidebar.classList.toggle("open");
}

function openMobileSidebar() {
    if (window.innerWidth > 768) return;

    sidebar.classList.add("mobile-open");
    sidebarOverlay?.classList.add("active");
    document.body.classList.add("sidebar-open");
}

function closeMobileSidebar() {
    sidebar.classList.remove("mobile-open");
    sidebarOverlay?.classList.remove("active");
    document.body.classList.remove("sidebar-open");
}

collapsed.addEventListener("click", () => {
    if (window.innerWidth <= 768) {
        closeMobileSidebar();
    } else {
        toggleDesktopSidebar();
    }
});

mobileMenuBtn?.addEventListener("click", () => {
    if (sidebar.classList.contains("mobile-open")) {
        closeMobileSidebar();
    } else {
        openMobileSidebar();
    }
});

sidebarOverlay?.addEventListener("click", closeMobileSidebar);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeMobileSidebar();
    }
});

sidebar.addEventListener("click", (event) => {
    const item = event.target.closest(
        "#newchat-btn, #code-studio-btn, #explore-btn, .recent-chats"
    );

    if (item && window.innerWidth <= 768) {
        closeMobileSidebar();
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
        closeMobileSidebar();
    }
});