document.addEventListener('DOMContentLoaded', function() {
    const tabList = document.getElementById('tabList');
    const closeSelected = document.getElementById('closeSelected');
    const createGroup = document.getElementById('createGroup');
    const notification = document.getElementById('notification');
    let allTabs = []; // Biến để lưu trữ thông tin tất cả các tab

    // Liệt kê tất cả tab đang mở
    chrome.tabs.query({}, function(tabs) {
        allTabs = tabs; // Lưu trữ danh sách tab
        if (tabs.length > 20) {
            notification.style.display = 'block';
            notification.textContent = 'Cảnh báo: Số tab vượt quá 20!';
        }

        tabs.forEach(tab => {
            const li = document.createElement('li');
            
            // 1. Tạo Checkbox
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'tab-checkbox';
            checkbox.value = tab.id; // Lưu tab ID vào value của checkbox
            checkbox.style.marginRight = '8px';
            
            // Tạo span chứa tiêu đề tab
            const titleSpan = document.createElement('span');
            titleSpan.textContent = tab.title;

            li.appendChild(checkbox);
            li.appendChild(titleSpan);

            // Chức năng chuyển tab khi click vào LI (trừ checkbox)
            li.onclick = (e) => {
                // Chỉ chuyển tab khi không click vào checkbox
                if (e.target !== checkbox) {
                    chrome.tabs.update(tab.id, {active: true});
                }
            };
            tabList.appendChild(li);
        });
    });

    // Đóng tab hiện tại (giữ nguyên chức năng này)
    closeSelected.onclick = function() {
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (tabs.length > 0) {
                chrome.tabs.remove(tabs[0].id);
                window.close(); // Đóng popup sau khi đóng tab
            }
        });
    };

    // 2. Tạo nhóm tab (Đã được nâng cấp)
    createGroup.onclick = function() {
        // Lấy ra tất cả checkbox đã được chọn
        const selectedCheckboxes = document.querySelectorAll('.tab-checkbox:checked');
        
        if (selectedCheckboxes.length === 0) {
            alert("Vui lòng chọn ít nhất một tab để nhóm.");
            return;
        }

        // Lấy ID của các tab đã chọn
        const selectedTabIds = Array.from(selectedCheckboxes).map(checkbox => parseInt(checkbox.value));
        
        const groupName = prompt("Nhập tên nhóm tag:", "Tag Mới");
        
        if (groupName) {
            // Gọi API để nhóm các tab đã chọn
            chrome.tabs.group({tabIds: selectedTabIds}, function(groupId) {
                if (groupId !== -1) {
                    // Cập nhật tên nhóm
                    chrome.tabGroups.update(groupId, {title: groupName, color: 'blue'});
                    notification.style.display = 'block';
                    notification.style.color = '#2ecc71';
                    notification.textContent = `Đã tạo nhóm tag "${groupName}" thành công!`;
                    // Tự động đóng popup sau 2 giây
                    setTimeout(() => {
                        window.close();
                    }, 2000);
                } else {
                    alert("Không thể tạo nhóm tab.");
                }
            });
        }
    };
});