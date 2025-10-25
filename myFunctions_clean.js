// ===========================================
// myFunctions.js - نسخة مُنقّحة ونظيفة
// ===========================================

// ===========================================
// 1. وظائف التحقق (Validation Functions)
// ===========================================

/**
 * التحقق من أن النص يحتوي أحرف إنجليزية فقط وبدون فراغات (لـ اسم التطبيق)
 * @param {string} str النص المراد فحصه
 * @returns {boolean} نتيجة التحقق
 */
function isEnglishNoSpaces(str) {
    if (!str || str.length === 0) return false;
    return /^[a-zA-Z]+$/.test(str);
}

/**
 * التحقق من أن النص يحتوي أحرف إنجليزية فقط (مع إمكانية وجود فراغات لـ اسم الشركة)
 * @param {string} str النص المراد فحصه
 * @returns {boolean} نتيجة التحقق
 */
function isEnglish(str) {
    if (!str || str.length === 0) return false;
    return /^[a-zA-Z\s]+$/.test(str);
}

/**
 * التحقق من صحة رابط URL
 * @param {string} str الرابط المراد فحصه
 * @returns {boolean} نتيجة التحقق
 */
function isValidUrl(str) {
    if (!str) return false;
    return str.startsWith('http://') || str.startsWith('https://');
}


// ===========================================
// 2. وظائف إدارة بيانات التطبيقات (استخدام localStorage)
// ===========================================

const STORAGE_KEY = 'ai_apps_data';

/**
 * جلب جميع التطبيقات المحفوظة
 * @returns {Array<Object>} مصفوفة التطبيقات
 */
function getApps() {
    const appsJson = localStorage.getItem(STORAGE_KEY);
    return appsJson ? JSON.parse(appsJson) : [];
}

/**
 * حفظ تطبيق جديد
 * @param {Object} appObj كائن التطبيق
 */
function saveApp(appObj) {
    const apps = getApps();
    apps.push(appObj);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
}


// ===========================================
// 3. وظيفة عرض أخطاء التحقق في Modal
// ===========================================

/**
 * عرض أخطاء التحقق في Modal
 * @param {Array<string>} errors مصفوفة رسائل الأخطاء
 */
function displayValidationErrors(errors) {
    const $modal = $('#validationModal');
    const $list = $('#validationErrors');
    $list.empty();

    errors.forEach(msg => {
        $list.append(`<li>${msg}</li>`);
    });

    $modal.css('display', 'flex');
}


// ===========================================
// 4. معالجة نموذج (add_app.html)
// ===========================================

function handleSubmit(e) {
    e.preventDefault();

    const appName = $('#appName').val().trim();
    const company = $('#company').val().trim();
    const website = $('#website').val().trim();
    const isFree = $('input[name="isFree"]:checked').val() === 'true';
    const category = $('#category').val();
    const description = $('#description').val().trim();

    let ok = true;
    let messages = [];

    if (!isEnglishNoSpaces(appName)) {
        ok = false;
        messages.push('❌ اسم التطبيق يجب أن يحتوي أحرف إنجليزية فقط وبدون فراغات.');
    }
    if (!isEnglish(company)) {
        ok = false;
        messages.push('❌ اسم الشركة يجب أن يحتوي أحرف إنجليزية فقط.');
    }
    if (!isValidUrl(website)) {
        ok = false;
        messages.push('❌ الرجاء إدخال رابط صالح يبدأ بـ http:// أو https://');
    }
    if (!category) {
        ok = false;
        messages.push('❌ الرجاء اختيار مجال الاستخدام من القائمة.');
    }
    if (!description || description.length < 10) {
        ok = false;
        messages.push('❌ الوصف لا يمكن أن يكون فارغاً ويجب أن يكون 10 أحرف على الأقل.');
    }

    if (!ok) {
        displayValidationErrors(messages);
        return;
    }

    const appObj = {
        name: appName,
        company: company,
        website: website,
        free: isFree,
        category: category,
        description: description,
        createdAt: new Date().toISOString()
    };

    saveApp(appObj);

    window.location.href = 'apps.html';
}


// ===========================================
// 5. معالجة صفحة apps.html (عرض الجدول)
// ===========================================

function populateAppsTable() {
    const apps = getApps();
    const $tbody = $('#appsTableBody');

    $tbody.find('tr').not('.details-row').slice(0, 1).remove();

    if (apps.length === 0) {
        $tbody.append('<tr><td colspan="6" style="text-align: center; color: #dc3545; font-weight: bold;">لا توجد تطبيقات مُضافة حاليًا.</td></tr>');
        return;
    }

    $tbody.find('tr[data-app-name]').remove();
    $tbody.find('tr.details-row').remove();

    apps.forEach(app => {
        const safeName = $('<div>').text(app.name).html();
        const row = `
            <tr data-app-name="${safeName}">
                <td>${safeName}</td>
                <td>${$('<div>').text(app.company).html()}</td>
                <td>${$('<div>').text(app.category).html()}</td>
                <td>
                    <input type="radio" name="status-${safeName}" value="مجاني" ${app.free ? 'checked' : ''} disabled> مجاني
                    <input type="radio" name="status-${safeName}" value="غير مجاني" ${!app.free ? 'checked' : ''} disabled> غير مجاني
                </td>
                <td><input type="checkbox" class="show-details-checkbox"></td>
                <td><a href='${app.website}' target="_blank" rel="noopener noreferrer">زيارة الموقع</a></td>
            </tr>
            <tr class="details-row" style="display:none;">
                <td colspan="6">
                    <strong>شرح مختصر:</strong> ${$('<div>').text(app.description).html()}
                </td>
            </tr>
        `;
        $tbody.append(row);
    });
}


// ===========================================
// 6. تهيئة المستند (Document Ready) باستخدام JQuery
// ===========================================

$(document).ready(function () {

    if (!$('#validationModal').length) {
        $('body').append(`
            <div id="validationModal" class="modal" style="display:none;">
                <div class="confirmation-modal">
                    <h2>خطأ في إدخال البيانات</h2>
                    <ul id="validationErrors"></ul>
                    <button id="close-modal" class="btn primary">إغلاق</button>
                </div>
            </div>
        `);
        $(document).on('click', '#close-modal', function () {
            $('#validationModal').css('display', 'none');
        });
    }

    if (window.location.pathname.includes('add_app.html')) {
        $('#appForm').on('submit', handleSubmit);
        $('#resetBtn').on('click', function () {
            $('#appForm')[0].reset();
        });
    }

    if (window.location.pathname.includes('apps.html')) {
        populateAppsTable();

        $(document).on('change', '.show-details-checkbox', function () {
            const $row = $(this).closest('tr');
            const $detailsRow = $row.next('.details-row');
            if (this.checked) {
                $detailsRow.slideDown(200);
            } else {
                $detailsRow.slideUp(200);
            }
        });
    }

    $(document).on('click', '.info-button', function () {
        var targetID = $(this).data('target');
        $('#' + targetID).toggle();
        if ($(this).text() === 'إظهار التفاصيل') {
            $(this).text('إخفاء التفاصيل');
        } else {
            $(this).text('إظهار التفاصيل');
        }
    });

    $(document).on('change', 'input[type="radio"]', function () {
        const $row = $(this).closest('tr');
        const $detailsRow = $row.next('.details-row');
        if ($detailsRow.length) {
            $detailsRow.slideDown(200);
        }
    });
});
