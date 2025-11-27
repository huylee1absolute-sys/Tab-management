document.addEventListener('DOMContentLoaded', function () {
  const tabList = document.getElementById('tabList');
  const closeSelectedBtn = document.getElementById('closeSelected');     // Đổi tên cho rõ nghĩa
  const createGroupBtn = document.getElementById('createGroup');
  const manageGroupsBtn = document.getElementById('manageGroups');
  const notification = document.getElementById('notification');

  let selectedTabIds = []; // Lưu các tab được chọn

  // Cập nhật lại danh sách tab
  function loadTabs() {
    tabList.innerHTML = '';
    selectedTabIds = []; // reset chọn khi reload

    chrome.tabs.query({}, function (tabs) {
      if (tabs.length > 50) {
        notification.style.display = 'block';
        notification.textContent = `Cảnh báo: Đang mở ${tabs.length} tab!`;
      } else {
        notification.style.display = 'none';
      }

      tabs.forEach(tab => {
        const li = document.createElement('li');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.dataset.tabId = tab.id;
        checkbox.onchange = () => {
          const id = tab.id;
          if (checkbox.checked) {
            if (!selectedTabIds.includes(id)) selectedTabIds.push(id);
          } else {
            selectedTabIds = selectedTabIds.filter(x => x !== id);
          }
          updateCloseButton();
        };

        const titleSpan = document.createElement('span');
        titleSpan.textContent = tab.title || '(không có tiêu đề)';
        titleSpan.style.marginLeft = '8px';
        titleSpan.style.cursor = 'pointer';
        titleSpan.onclick = () => {
          chrome.tabs.update(tab.id, { active: true });
          chrome.windows.update(tab.windowId, { focused: true });
        };

        // Hiển thị tag nếu có
        if (tab.groupId && tab.groupId > 0) {
          chrome.tabGroups.get(tab.groupId, group => {
            if (!chrome.runtime.lastError && group.title) {
              const tag = document.createElement('span');
              tag.textContent = ` [${group.title}]`;
              tag.style.color = '#e74c3c';
              tag.style.fontWeight = 'bold';
              titleSpan.appendChild(tag);
            }
            li.appendChild(checkbox);
            li.appendChild(titleSpan);
            tabList.appendChild(li);
          });
        } else {
          li.appendChild(checkbox);
          li.appendChild(titleSpan);
          tabList.appendChild(li);
        }
      });
    });
  }

  // Cập nhật text nút đóng theo số lượng tab được chọn
  function updateCloseButton() {
    if (selectedTabIds.length === 0) {
      closeSelectedBtn.textContent = 'Chưa chọn tab nào để đóng';
      closeSelectedBtn.disabled = true;
    } else {
      closeSelectedBtn.textContent = `Đóng ${selectedTabIds.length} tab đã chọn`;
      closeSelectedBtn.disabled = false;
    }
  }

  // === ĐÓNG NHIỀU TAB ĐÃ CHỌN ===
  closeSelectedBtn.onclick = function () {
    if (selectedTabIds.length === 0) {
      alert('Vui lòng chọn ít nhất một tab để đóng!');
      return;
    }

    if (selectedTabIds.length > 30) {
      if (!confirm(`Bạn chắc chắn muốn đóng ${selectedTabIds.length} tab?`)) {
        return;
      }
    }

    chrome.tabs.remove(selectedTabIds, () => {
      if (chrome.runtime.lastError) {
        alert('Lỗi khi đóng tab: ' + chrome.runtime.lastError.message);
      } else {
        alert(`Đã đóng ${selectedTabIds.length} tab!`);
        selectedTabIds = [];
        loadTabs();
      }
    });
  };

  // === TẠO NHÓM TAG CHO CÁC TAB ĐÃ CHỌN ===
  createGroupBtn.onclick = function () {
    if (selectedTabIds.length === 0) {
      alert('Vui lòng chọn ít nhất một tab để đánh dấu tag!');
      return;
    }

    const groupName = prompt('Nhập tên Tag mới:', 'Tag mới');
    if (!groupName) return;

    chrome.tabs.group({ tabIds: selectedTabIds }, groupId => {
      if (chrome.runtime.lastError || !groupId) {
        alert('Lỗi tạo nhóm!');
        return;
      }
      chrome.tabGroups.update(groupId, {
        title: groupName,
        color: 'blue' // bạn có thể random màu nếu thích
      }, () => {
        selectedTabIds = [];
        loadTabs();
      });
    });
  };

 // === QUẢN LÝ TAG SIÊU DỄ - KHÔNG CẦN GÕ ID DÀI NỮA ===
manageGroupsBtn.onclick = function () {
  chrome.tabGroups.query({}, groups => {
    if (groups.length === 0) {
      alert('Hiện chưa có tag nào để quản lý cả!');
      return;
    }

    // Tạo danh sách đánh số thứ tự đẹp đẽ
    let message = '📋 DANH SÁCH TAG HIỆN TẠI:\n\n';
    groups.forEach((g, index) => {
      const status = g.collapsed ? '🔽 (đã thu gọn)' : '🔓 (đang mở)';
      message += `${index + 1}. [${g.title || 'Chưa đặt tên'}] → ${g.tabIds?.length || 0} tab ${status}\n`;
    });
    message += '\n👉 Nhập số thứ tự (1, 2, 3...) của tag muốn quản lý:';

    const choice = parseInt(prompt(message));
    if (!choice || choice < 1 || choice > groups.length) {
      alert('Số không hợp lệ!');
      return;
    }

    const selectedGroup = groups[choice - 1];  // Lấy đúng nhóm theo số thứ tự

    const action = prompt(
      `Đã chọn tag: "${selectedGroup.title || 'Chưa đặt tên'}"\n\n` +
      `Chọn hành động:\n` +
      `• rename → Đổi tên\n` +
      `• delete → Xóa tag (giữ lại tab)\n` +
      `• toggle → Thu gọn / Mở rộng\n` +
      `• color  → Đổi màu tag`,
      'rename'
    ).toLowerCase().trim();

    if (action === 'rename') {
      const newName = prompt('Nhập tên mới:', selectedGroup.title || '');
      if (newName) {
        chrome.tabGroups.update(selectedGroup.id, { title: newName }, () => {
          alert('Đổi tên thành công!');
          loadTabs();
        });
      }

    } else if (action === 'delete') {
      if (confirm(`Xóa tag "${selectedGroup.title || 'Chưa đặt tên'}"?\nCác tab vẫn được giữ lại.`)) {
        chrome.tabs.ungroup(selectedGroup.tabIds || [], () => {
          alert('Đã xóa tag!');
          loadTabs();
        });
      }

    } else if (action === 'toggle') {
      chrome.tabGroups.update(selectedGroup.id, { collapsed: !selectedGroup.collapsed }, () => {
        loadTabs();
      });

    } else if (action === 'color') {
      const color = prompt(
        'Chọn màu (grey, blue, red, yellow, green, pink, purple, cyan, orange):',
        'blue'
      );
      if (color) {
        chrome.tabGroups.update(selectedGroup.id, { color: color }, () => loadTabs());
      }
    }
  });
};

  // Khởi chạy lần đầu
  loadTabs();
  updateCloseButton();
});