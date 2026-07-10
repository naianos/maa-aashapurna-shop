const inventoryItems = ["कैलादेवी खली", "उत्तम भोग खली", "चपड़", "बाजरा", "टिवाना", "सुदाना", "एच.पी.एम.आर"];

let customersData = JSON.parse(localStorage.getItem('shopCustomers')) || {};
let shopRates = JSON.parse(localStorage.getItem('shopRates')) || {};
let shopFactoryRates = JSON.parse(localStorage.getItem('shopFactoryRates')) || {};
let shopStock = JSON.parse(localStorage.getItem('shopStock')) || {};
let salesData = JSON.parse(localStorage.getItem('shopSales')) || { daily: {}, monthly: {} };

inventoryItems.forEach(item => { if(shopStock[item] === undefined) shopStock[item] = 0; });

// Date nikalne ka pakka formula (Taki Sales Stats hamesha sahi rahein)
function getTodayKey() {
    let d = new Date();
    return d.getDate() + "-" + (d.getMonth() + 1) + "-" + d.getFullYear(); // jaise 14-5-2026
}

function getMonthKey() {
    let d = new Date();
    return (d.getMonth() + 1) + "-" + d.getFullYear(); // jaise 5-2026
}

// ==========================================
// 1. LOGIN & DASHBOARD
// ==========================================
function performLogin() {
    let id = document.getElementById("loginId").value;
    let pass = document.getElementById("loginPass").value;
    if (id === "SHUBHAMJAT" && pass === "9993334522") {
        document.getElementById("loginView").style.display = "none";
        document.getElementById("appContainer").classList.remove("hidden");
        updateDashboardMetrics();
    } else {
        document.getElementById("loginError").style.display = "block";
    }
}

function updateDashboardMetrics() {
    let today = getTodayKey();
    let monthKey = getMonthKey();
    
    // Sales update (Ab ekdam perfect kaam karega)
    document.getElementById("todaySale").innerText = "₹" + (salesData.daily[today] || 0);
    document.getElementById("monthSale").innerText = "₹" + (salesData.monthly[monthKey] || 0);
    
    // Udhaar update
    let customerKeys = Object.keys(customersData);
    let totalUdhaar = 0;
    customerKeys.forEach(code => { totalUdhaar += (customersData[code].udhaar || 0); });
    document.getElementById("totalCustomers").innerText = customerKeys.length;
    document.getElementById("totalUdhaar").innerText = "₹" + totalUdhaar;
}

function goBackToDashboard() {
    document.getElementById("customerSearchView").classList.add("hidden");
    document.getElementById("sellItemsView").classList.add("hidden");
    document.getElementById("bhugtanView").classList.add("hidden");
    document.getElementById("stockView").classList.add("hidden");
    document.getElementById("dashboardView").classList.remove("hidden");
    updateDashboardMetrics();
}

// ==========================================
// 2. CUSTOMER MANAGEMENT
// ==========================================
function openCustomerModal() { document.getElementById("customerModal").style.display = "block"; }
function closeCustomerModal() { document.getElementById("customerModal").style.display = "none"; }

function saveNewCustomer() {
    let code = document.getElementById("newCode").value;
    let name = document.getElementById("newName").value;
    let mobile = document.getElementById("newMobile").value;
    if (!code || !name) { alert("⚠️ कोड और नाम ज़रूरी है!"); return; }
    
    customersData[code] = { name: name, mobile: mobile, udhaar: 0, history: [] };
    localStorage.setItem('shopCustomers', JSON.stringify(customersData));
    
    alert("✅ ग्राहक जुड़ गया!");
    document.getElementById("newCode").value = '';
    document.getElementById("newName").value = '';
    document.getElementById("newMobile").value = '';
    closeCustomerModal(); 
    updateDashboardMetrics();
}

function openCustomerSearch() {
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("customerSearchView").classList.remove("hidden");
    document.getElementById("billingArea").classList.add("hidden");
}

function searchAndShowAccount() {
    let code = document.getElementById("searchCustomerCode").value;
    let area = document.getElementById("billingArea");
    
    if (customersData[code]) {
        let c = customersData[code];
        let historyHTML = (c.history || []).map(h => `<tr><td>${h.date}</td><td>${h.items.map(i => i.name + "(" + i.qty + ")").join(', ')}</td></tr>`).join('');
        
        area.innerHTML = `
            <div class="card" style="border: 2px solid #218c53;">
                <h3>👤 ${c.name}</h3>
                <p>📞 मोबाइल: ${c.mobile}</p>
                <h2 style="color: #218c53;">कुल बकाया उधार: ₹${c.udhaar}</h2>
                <h4 style="margin-top:15px;">🛍️ पुरानी खरीद:</h4>
                <table class="billing-table"><tr><th>तारीख</th><th>सामान (बोरी)</th></tr>${historyHTML || "<tr><td colspan='2'>कोई रिकॉर्ड नहीं</td></tr>"}</table>
                <div style="margin-top:15px; display:flex; gap:10px;">
                    <button onclick="downloadCustomerAccount('${code}')" class="btn-primary">⬇️ PDF डाउनलोड</button>
                    <button onclick="sendAccountToWhatsApp('${code}')" class="btn-success">💬 WhatsApp</button>
                </div>
            </div>`;
        area.classList.remove("hidden");
    } else {
        alert("❌ गलत कोड!");
        area.classList.add("hidden");
    }
}

function downloadCustomerAccount(code) {
    let c = customersData[code];
    let element = document.createElement('div');
    element.innerHTML = `<h2 style="color:green; text-align:center;">माँ आशापूर्णा खली एवं पशुआहार</h2><hr><h3>ग्राहक: ${c.name}</h3><h2>कुल बकाया: Rs. ${c.udhaar}</h2>`;
    html2pdf().from(element).save(`Khata_${c.name}.pdf`);
}

function sendAccountToWhatsApp(code) {
    let c = customersData[code];
    let msg = `*🏪 माँ आशापूर्णा खली एवं पशुआहार*\n\n👤 *ग्राहक:* ${c.name}\n💰 *कुल उधार बकाया:* ₹${c.udhaar}\n\n🙏 *कृपया अपना भुगतान जल्द करें।*`;
    window.open(`https://wa.me/91${c.mobile}?text=${encodeURIComponent(msg)}`, '_blank');
}

// ==========================================
// 3. BILLING & SALES
// ==========================================
function openSellItems() {
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("sellItemsView").classList.remove("hidden");
    
    let html = `<table class="billing-table"><tr><th>सामान</th><th>मात्रा</th><th>रेट</th><th>कुल</th></tr>`;
    inventoryItems.forEach((item, i) => {
        html += `<tr>
            <td>${item} <br><small>(स्टॉक: ${shopStock[item]||0})</small></td>
            <td><input type="number" id="bill_qty_${i}" oninput="calculateBill()" placeholder="0"></td>
            <td><input type="number" id="bill_rate_${i}" oninput="calculateBill()" value="${shopRates[item]||0}"></td>
            <td><strong id="bill_rowTotal_${i}">0</strong></td>
        </tr>`;
    });
    html += `</table><div class="grand-total-box">कुल बिल: ₹<span id="bill_grandTotal">0</span></div>`;
    document.getElementById("sellItemsTableArea").innerHTML = html;
}

function calculateBill() {
    let grandTotal = 0;
    inventoryItems.forEach((item, i) => {
        let q = parseFloat(document.getElementById(`bill_qty_${i}`).value) || 0;
        let r = parseFloat(document.getElementById(`bill_rate_${i}`).value) || 0;
        document.getElementById(`bill_rowTotal_${i}`).innerText = q * r;
        grandTotal += (q * r);
    });
    document.getElementById(`bill_grandTotal`).innerText = grandTotal;
}

function processSellBill() {
    let code = document.getElementById("sellCustomerCode").value;
    let total = parseFloat(document.getElementById("bill_grandTotal").innerText);
    
    if (!customersData[code]) { alert("❌ गलत कोड!"); return; }
    if (total === 0) { alert("⚠️ बिल 0 है!"); return; }
    if (!customersData[code].history) customersData[code].history = [];
    
    let items = [];
    let billMsg = `🏪 माँ आशापूर्णा खली एवं पशुआहार\n\n👤 ग्राहक: ${customersData[code].name}\n\n`;
    
    inventoryItems.forEach((item, i) => {
        let q = parseFloat(document.getElementById(`bill_qty_${i}`).value) || 0;
        if(q > 0) {
            items.push({ name: item, qty: q });
            shopStock[item] = (shopStock[item] || 0) - q;
            billMsg += `🔹 ${item}: ${q} बोरी\n`;
        }
    });

    let todayStr = getTodayKey();
    let monthStr = getMonthKey();
    let displayTime = new Date().toLocaleTimeString('hi-IN');
    let displayDate = new Date().toLocaleDateString('hi-IN');

    // Sales Record (Upar Niche wale stats yahan se aayenge)
    salesData.daily[todayStr] = (salesData.daily[todayStr] || 0) + total;
    salesData.monthly[monthStr] = (salesData.monthly[monthStr] || 0) + total;
    localStorage.setItem('shopSales', JSON.stringify(salesData));

    // Customer Record
    customersData[code].history.push({ date: displayDate + " " + displayTime, items: items });
    customersData[code].udhaar = (customersData[code].udhaar || 0) + total;
    
    localStorage.setItem('shopCustomers', JSON.stringify(customersData));
    localStorage.setItem('shopStock', JSON.stringify(shopStock));
    
    billMsg += `\n💰 कुल बिल: ₹${total}\n🛑 नया बकाया: ₹${customersData[code].udhaar}\n🙏 धन्यवाद!`;
    if (confirm("✅ बिल सेव हो गया! क्या WhatsApp पर शेयर करना है?")) {
        window.open(`https://wa.me/91${customersData[code].mobile}?text=${encodeURIComponent(billMsg)}`, '_blank');
    }
    
    goBackToDashboard();
}

// ==========================================
// 4. PAYMENTS & DELETE CUSTOMER
// ==========================================
function openBhugtanView() {
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("bhugtanView").classList.remove("hidden");
    
    let html = `<table class="billing-table"><tr><th>नाम</th><th>उधार</th><th>जमा / हटाएं</th></tr>`;
    Object.keys(customersData).forEach(code => {
        let c = customersData[code];
        html += `<tr>
            <td>${c.name}</td>
            <td style="color:red; font-weight:bold;">₹${c.udhaar}</td>
            <td>
                <input type="number" id="pay_${code}" style="width:70px" placeholder="रकम"> 
                <button onclick="savePayment('${code}')" class="btn-primary" style="padding: 5px 8px;">✔</button>
                <button onclick="deleteCustomer('${code}')" style="background:red; color:white; border:none; padding:5px 8px; border-radius:4px; cursor:pointer;">🗑️</button>
            </td>
        </tr>`;
    });
    document.getElementById("bhugtanTableArea").innerHTML = html + "</table>";
}

function savePayment(code) {
    let amt = parseFloat(document.getElementById(`pay_${code}`).value);
    let c = customersData[code];

    if (isNaN(amt) || amt <= 0) {
        alert("⚠️ कृपया सही रकम डालें!");
        return;
    }

    if (amt > c.udhaar) {
        let returnMoney = amt - c.udhaar;
        alert(`⚠️ पापा ध्यान दें:\n\nग्राहक का सिर्फ ₹${c.udhaar} उधार था।\nकृपया ग्राहक को ₹${returnMoney} वापस कर दें।\n\nखाता अब शून्य (0) हो गया है।`);
        c.udhaar = 0;
    } else {
        c.udhaar -= amt;
        alert(`✅ ₹${amt} जमा हो गए!\nअब ग्राहक का बाकी उधार ₹${c.udhaar} है।`);
    }

    localStorage.setItem('shopCustomers', JSON.stringify(customersData));
    openBhugtanView(); 
    updateDashboardMetrics();
}

function deleteCustomer(code) {
    let c = customersData[code];
    if (confirm(`⚠️ ध्यान दें!\nक्या आप सच में ${c.name} का खाता डिलीट करना चाहते हैं?\n(यह वापस नहीं आएगा)`)) {
        delete customersData[code];
        localStorage.setItem('shopCustomers', JSON.stringify(customersData));
        alert("🗑️ खाता सफलता से हटा दिया गया!");
        openBhugtanView();
        updateDashboardMetrics();
    }
}

// ==========================================
// 5. STOCK & RATES SETTINGS
// ==========================================
function openStockView() {
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("stockView").classList.remove("hidden");
    
    let html = `<table class="billing-table"><tr><th>सामान</th><th>स्टॉक (बोरी)</th></tr>`;
    inventoryItems.forEach((item, i) => {
        html += `<tr><td>${item}</td><td><input type="number" id="st_${i}" value="${shopStock[item]||0}"></td></tr>`;
    });
    document.getElementById("stockTableArea").innerHTML = html + `</table><button onclick="saveStock()" class="btn-success" style="margin-top:15px;">💾 सेव स्टॉक</button>`;
}

function saveStock() {
    inventoryItems.forEach((item, i) => shopStock[item] = parseInt(document.getElementById(`st_${i}`).value)||0);
    localStorage.setItem('shopStock', JSON.stringify(shopStock));
    alert("✅ स्टॉक अपडेट हो गया!");
    goBackToDashboard();
}

function openRateSettings() {
    let html = `<table class="billing-table" style="width: 100%; text-align: center;">
                <tr>
                    <th>सामान</th>
                    <th>फैक्ट्री रेट (₹)</th>
                    <th>बिक्री रेट (₹)</th>
                    <th>मुनाफा/नुकसान</th>
                </tr>`;
                
    inventoryItems.forEach((item, i) => {
        let fRate = shopFactoryRates[item] || 0;
        let sRate = shopRates[item] || 0;
        let diff = sRate - fRate;
        let color = diff >= 0 ? "green" : "red";
        let sign = diff > 0 ? "+" : "";

        html += `<tr>
            <td>${item}</td>
            <td><input type="number" id="f_rt_${i}" value="${fRate}" oninput="calcPnL(${i})" style="width:60px;"></td>
            <td><input type="number" id="s_rt_${i}" value="${sRate}" oninput="calcPnL(${i})" style="width:60px;"></td>
            <td><strong id="pnl_${i}" style="color:${color}; font-size:18px;">${sign}${diff}</strong></td>
        </tr>`;
    });
    
    html += `</table>`;
    document.getElementById("rateInputsArea").innerHTML = html;
    document.getElementById("rateModal").style.display = "block";
}

function calcPnL(i) {
    let fRate = parseFloat(document.getElementById(`f_rt_${i}`).value) || 0;
    let sRate = parseFloat(document.getElementById(`s_rt_${i}`).value) || 0;
    let diff = sRate - fRate;
    
    let el = document.getElementById(`pnl_${i}`);
    if (diff >= 0) {
        el.style.color = "green";
        el.innerText = (diff > 0 ? "+" : "") + diff;
    } else {
        el.style.color = "red";
        el.innerText = diff;
    }
}

function closeRateSettings() { document.getElementById("rateModal").style.display = "none"; }

function saveRates() {
    inventoryItems.forEach((item, i) => {
        shopFactoryRates[item] = parseFloat(document.getElementById(`f_rt_${i}`).value) || 0;
        shopRates[item] = parseFloat(document.getElementById(`s_rt_${i}`).value) || 0;
    });
    
    localStorage.setItem('shopFactoryRates', JSON.stringify(shopFactoryRates));
    localStorage.setItem('shopRates', JSON.stringify(shopRates));
    
    closeRateSettings();
    alert("✅ रेट और मुनाफा/नुकसान अपडेट हो गया!");
}