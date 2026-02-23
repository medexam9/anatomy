let sectionCount = 0;
let currentSectionId = null;

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    generateColorButtons();
    checkLoginStatus();
});

function checkLoginStatus() {
    const savedName = localStorage.getItem('anatomy_username');
    if (savedName) {
        document.getElementById('login-page').classList.add('hidden');
        document.getElementById('editor-page').classList.remove('hidden');
        document.getElementById('display-name').innerText = savedName;
        loadFromMyFiles(); 
    }
}

function login() {
    const name = document.getElementById('username-input').value.trim();
    if (name) {
        localStorage.setItem('anatomy_username', name);
        document.getElementById('login-page').style.opacity = '0';
        setTimeout(() => { checkLoginStatus(); if(!localStorage.getItem('anatomy_saved_work')) addNewSection(); }, 500);
    } else {
        alert("يرجى إدخال اسمك أولاً");
    }
}

function saveToMyFiles() {
    const content = document.getElementById('main-container').innerHTML;
    localStorage.setItem('anatomy_saved_work', content);
    localStorage.setItem('anatomy_section_count', sectionCount);
    showToast();
}

function loadFromMyFiles() {
    const savedContent = localStorage.getItem('anatomy_saved_work');
    if (savedContent) {
        document.getElementById('main-container').innerHTML = savedContent;
        sectionCount = parseInt(localStorage.getItem('anatomy_section_count')) || 1;
        const sections = document.querySelectorAll('.print-area');
        if(sections.length > 0) currentSectionId = sections[sections.length - 1].id;
        lucide.createIcons();
    } else {
        addNewSection();
    }
}

function showToast() {
    const toast = document.getElementById('toast');
    toast.classList.remove('translate-y-20', 'opacity-0');
    setTimeout(() => toast.classList.add('translate-y-20', 'opacity-0'), 3000);
}

// 1. إدارة الأوراق وتصدير الصورة
function addNewSection() {
    sectionCount++;
    currentSectionId = `section-${sectionCount}`;
    
    const main = document.getElementById('main-container');
    const section = document.createElement('div');
    section.id = currentSectionId;
    section.className = 'print-area group border-2 border-transparent hover:border-blue-100 transition-all cursor-text';
    section.onclick = function() { currentSectionId = this.id; };
    
    section.innerHTML = `
        <div class="absolute -right-16 top-4 flex flex-col gap-3 no-print opacity-0 group-hover:opacity-100 transition-all duration-300 z-20">
            <button onclick="saveAsImage('${section.id}')" class="p-3 bg-white shadow-lg rounded-full hover:bg-emerald-50 text-emerald-600 border border-slate-100" title="حفظ كصورة"><i data-lucide="image" class="w-5 h-5"></i></button>
            <button onclick="window.print()" class="p-3 bg-white shadow-lg rounded-full hover:bg-blue-50 text-blue-600 border border-slate-100" title="طباعة الورقة"><i data-lucide="printer" class="w-5 h-5"></i></button>
            <button onclick="document.getElementById('${section.id}').remove()" class="p-3 bg-white shadow-lg rounded-full hover:bg-red-50 text-red-600 border border-slate-100" title="حذف الورقة"><i data-lucide="trash-2" class="w-5 h-5"></i></button>
        </div>
        <div class="page-header">
            <span>الفريق العلمي 2026</span>
            <span>التشريح 1 (الرأس و العنق و الأطراف)</span>
        </div>
        <div class="content-area flex flex-col gap-4">
            <h2 contenteditable="true" data-placeholder="اكتب عنوان المحاضرة هنا..." class="text-3xl font-black text-center text-slate-800 mb-6 border-b-2 border-slate-100 pb-4 outline-none"></h2>
            <div class="elements-container space-y-4 flex-1 outline-none min-h-[500px]" contenteditable="true" data-placeholder="انقر هنا لبدء الكتابة الحرة، أو أضف عناصر من القائمة الجانبية..."></div>
        </div>
    `;
    main.appendChild(section);
    main.scrollTo({ top: main.scrollHeight, behavior: 'smooth' });
    lucide.createIcons();
}

function saveAsImage(sectionId) {
    const section = document.getElementById(sectionId);
    section.classList.add('exporting'); // إخفاء الأزرار والحدود
    
    html2canvas(section, { 
        scale: 2, 
        backgroundColor: "#ffffff",
        useCORS: true
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = `Anatomy_Notes_${Date.now()}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
        section.classList.remove('exporting'); // إعادة إظهار الأزرار
    });
}

// 2. العناصر الأساسية والتنسيقات
function addSubHeading(sectionId) {
    if(!sectionId) return alert('يرجى النقر داخل الورقة أولاً');
    const container = document.querySelector(`#${sectionId} .elements-container`);
    const wrapper = document.createElement('div');
    wrapper.className = "relative group/item mt-8 mb-4";
    wrapper.innerHTML = `
        <h3 contenteditable="true" data-placeholder="عنوان فرعي..." class="text-xl font-extrabold text-blue-900 border-r-4 border-blue-600 pr-4 py-1 outline-none"></h3>
        <button contenteditable="false" onclick="this.parentElement.remove()" class="no-print absolute top-1 left-2 hidden group-hover/item:block text-slate-400 hover:text-red-500 bg-slate-100 rounded-md p-1"><i data-lucide="trash" class="w-4 h-4"></i></button>
    `;
    container.appendChild(wrapper);
    lucide.createIcons();
}

// 3. البطاقات المتنوعة
function generateColorButtons() {
    const container = document.getElementById('color-cards-container');
    const colors = ['bg-red-200','bg-indigo-200','bg-green-200','bg-amber-200'];
    const icons = ['heart','microscope','bone','activity'];
    colors.forEach((color, index) => {
        const btn = document.createElement('button');
        btn.className = `w-10 h-10 rounded-xl ${color} flex items-center justify-center hover:scale-105 transition shadow-sm border border-white/50`;
        btn.innerHTML = `<i data-lucide="${icons[index]}" class="w-5 h-5 text-slate-700 opacity-70"></i>`;
        btn.onclick = () => addCard(currentSectionId, index + 1, icons[index]);
        container.appendChild(btn);
    });
}

function addCard(sectionId, type, icon) {
    if(!sectionId) return;
    const container = document.querySelector(`#${sectionId} .elements-container`);
    const card = document.createElement('div');
    card.contentEditable = "false";
    card.className = `card-${type} p-5 rounded-2xl flex gap-4 items-start relative group/item my-3 shadow-sm`;
    card.innerHTML = `
        <div class="bg-white/60 p-3 rounded-full shadow-sm shrink-0"><i data-lucide="${icon}" class="w-6 h-6 text-slate-800"></i></div>
        <div class="flex-1 w-full">
            <div contenteditable="true" data-placeholder="المفهوم الأساسي" class="font-extrabold mb-1 text-lg outline-none text-slate-900 w-full"></div>
            <div contenteditable="true" data-placeholder="اكتب الشرح والتفاصيل هنا..." class="text-slate-700 text-sm outline-none min-h-[20px] w-full mt-2"></div>
        </div>
        <button onclick="this.parentElement.remove()" class="no-print absolute top-3 left-3 hidden group-hover/item:block text-slate-400 hover:text-red-500 bg-white rounded-full p-1 shadow"><i data-lucide="x" class="w-4 h-4"></i></button>
    `;
    container.appendChild(card);
    lucide.createIcons();
}

function addAlertCard(sectionId, type) {
    if(!sectionId) return;
    const container = document.querySelector(`#${sectionId} .elements-container`);
    const isWarning = type === 'warning';
    const cardClass = isWarning ? 'alert-warning' : 'alert-info';
    const icon = isWarning ? 'alert-triangle' : 'info';
    const title = isWarning ? 'تنبيه هام' : 'معلومة إضافية';
    const iconColor = isWarning ? 'text-amber-600' : 'text-blue-600';

    const card = document.createElement('div');
    card.contentEditable = "false";
    card.className = `${cardClass} p-4 rounded-xl flex gap-3 items-center relative group/item my-3`;
    card.innerHTML = `
        <i data-lucide="${icon}" class="w-6 h-6 ${iconColor} shrink-0"></i>
        <div class="flex-1">
            <span class="font-bold ${iconColor} text-sm mr-1">${title}:</span>
            <span contenteditable="true" data-placeholder="اكتب النص هنا..." class="text-slate-700 text-sm outline-none w-full font-semibold"></span>
        </div>
        <button onclick="this.parentElement.remove()" class="no-print absolute top-2 left-2 hidden group-hover/item:block text-slate-400 hover:text-red-500 bg-white/50 rounded-full p-1"><i data-lucide="x" class="w-4 h-4"></i></button>
    `;
    container.appendChild(card);
    lucide.createIcons();
}

function addDefinitionCard(sectionId) {
    if(!sectionId) return;
    const container = document.querySelector(`#${sectionId} .elements-container`);
    const card = document.createElement('div');
    card.contentEditable = "false";
    card.className = `def-card rounded-lg flex items-stretch relative group/item my-3 overflow-hidden`;
    card.innerHTML = `
        <div contenteditable="true" data-placeholder="المصطلح" class="def-term outline-none flex items-center justify-center"></div>
        <div contenteditable="true" data-placeholder="اكتب تعريف المصطلح أو ترجمته هنا..." class="flex-1 p-4 bg-slate-50 text-slate-700 text-sm outline-none font-semibold"></div>
        <button onclick="this.parentElement.remove()" class="no-print absolute top-2 left-2 hidden group-hover/item:block text-slate-400 hover:text-red-500 bg-white rounded-full p-1 shadow-sm"><i data-lucide="x" class="w-4 h-4"></i></button>
    `;
    container.appendChild(card);
    lucide.createIcons();
}

// 4. خرائط المفاهيم بالأسهم الدقيقة المحدثة
function addMap(sectionId) {
    if(!sectionId) return;
    const numNodes = parseInt(document.getElementById('map_nodes').value) || 3;
    const type = document.getElementById('map_type').value; 
    const container = document.querySelector(`#${sectionId} .elements-container`);
    
    let branchesHtml = '';
    for(let i=0; i<numNodes; i++) {
        branchesHtml += `<div contenteditable="true" data-placeholder="مفهوم فرعي" class="node-sub outline-none"></div>`;
    }

    // رسم أسهم دقيقة باستخدام SVG
    let svgArrows = `
    <svg class="absolute inset-0 w-full h-full pointer-events-none -z-10" preserveAspectRatio="none">
        <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#cbd5e1" />
            </marker>
        </defs>`;
        
    if (type === 'map-vertical') {
        svgArrows += `<path d="M 50% 25% L 50% 45%" stroke="#cbd5e1" stroke-width="2.5" fill="none" />`;
        svgArrows += `<path d="M 15% 45% L 85% 45%" stroke="#cbd5e1" stroke-width="2.5" fill="none" />`;
        for(let i=0; i<numNodes; i++) {
            let pos = 15 + (70 / (numNodes - 1 || 1)) * i;
            if(numNodes === 1) pos = 50;
            svgArrows += `<path d="M ${pos}% 45% L ${pos}% 55%" stroke="#cbd5e1" stroke-width="2.5" fill="none" marker-end="url(#arrowhead)"/>`;
        }
    } else {
        svgArrows += `<path d="M 40% 50% L 30% 50%" stroke="#cbd5e1" stroke-width="2.5" fill="none" />`;
        svgArrows += `<path d="M 30% 20% L 30% 80%" stroke="#cbd5e1" stroke-width="2.5" fill="none" />`;
        for(let i=0; i<numNodes; i++) {
            let pos = 20 + (60 / (numNodes - 1 || 1)) * i;
            if(numNodes === 1) pos = 50;
            svgArrows += `<path d="M 30% ${pos}% L 20% ${pos}%" stroke="#cbd5e1" stroke-width="2.5" fill="none" marker-end="url(#arrowhead)"/>`;
        }
    }
    svgArrows += `</svg>`;

    const map = document.createElement('div');
    map.contentEditable = "false";
    map.className = `map-container ${type} relative group/item bg-slate-50 border border-slate-200 rounded-2xl my-6 overflow-hidden`;
    map.innerHTML = `
        <button onclick="this.parentElement.remove()" class="no-print absolute top-3 left-3 hidden group-hover/item:block text-slate-400 hover:text-red-500 z-50 bg-white rounded-full p-1 shadow"><i data-lucide="trash" class="w-5 h-5"></i></button>
        ${svgArrows}
        <div contenteditable="true" data-placeholder="المفهوم الأساسي" class="node-main outline-none"></div>
        <div class="branches">
            ${branchesHtml}
        </div>
    `;
    container.appendChild(map);
    lucide.createIcons();
}

function addCircularMap(sectionId) {
    if(!sectionId) return;
    const num = parseInt(document.getElementById('map_nodes').value) || 4;
    const container = document.querySelector(`#${sectionId} .elements-container`);
    
    let nodesHtml = '';
    let svgLines = `
    <svg width="400" height="400" class="absolute top-0 left-0 -z-10 pointer-events-none">
        <defs>
            <marker id="circleArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#cbd5e1" />
            </marker>
        </defs>
    `;
    
    const radius = 130; 
    const centerX = 200;
    const centerY = 200;

    for(let i=0; i<num; i++) {
        const angle = (i * (360 / num)) * (Math.PI / 180);
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        const startX = centerX + 60 * Math.cos(angle);
        const startY = centerY + 60 * Math.sin(angle);
        
        svgLines += `<line x1="${startX}" y1="${startY}" x2="${x}" y2="${y}" stroke="#cbd5e1" stroke-width="2.5" marker-end="url(#circleArrow)"/>`;
        nodesHtml += `<div contenteditable="true" data-placeholder="فرع" class="circle-node outline-none" style="left: ${x}px; top: ${y}px;"></div>`;
    }
    svgLines += '</svg>';

    const map = document.createElement('div');
    map.contentEditable = "false";
    map.className = "relative group/item w-full flex justify-center py-8 my-6";
    map.innerHTML = `
        <button onclick="this.parentElement.remove()" class="no-print absolute top-0 left-0 hidden group-hover/item:block text-slate-400 hover:text-red-500 z-50 bg-white rounded-full p-1 shadow border"><i data-lucide="trash" class="w-5 h-5"></i></button>
        <div class="circular-map bg-slate-50/50 rounded-full border border-slate-100 shadow-sm">
            ${svgLines}
            <div contenteditable="true" data-placeholder="المحور" class="circle-center outline-none"></div>
            ${nodesHtml}
        </div>
    `;
    
    container.appendChild(map);
    lucide.createIcons();
}

function toggleMobileMenu() {
    document.getElementById('sidebar').classList.toggle('open');
}