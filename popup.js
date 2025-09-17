document.addEventListener('DOMContentLoaded', function() {
  const tabList = document.getElementById('tabList');
  const closeSelected = document.getElementById('closeSelected');
  const createGroup = document.getElementById('createGroup');
  const notification = document.getElementById('notification');
  let selectedTabIds = []; // Mảng lưu ID tab được chọn

  // Liệt kê tất cả tab đang mở với checkbox
  function loadTabs() {
    tabList.innerHTML = ''; // Xóa danh sách cũ
    chrome.tabs.query({}, function(tabs) {
      if (tabs.length > 20) {
        notification.style.display = 'block';
        notification.textContent = 'Cảnh báo: Số tab vượt quá 20!';
      }
      tabs.forEach(tab => {
        const li = document.createElement('li');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.dataset.tabId = tab.id;
        checkbox.onchange = function() {
          const tabId = parseInt(this.dataset.tabId);
          if (this.checked) {
            selectedTabIds.push(tabId);
          } else {
            selectedTabIds = selectedTabIds.filter(id => id !== tabId);
          }
        };
        const titleSpan = document.createElement('span');
        titleSpan.textContent = tab.title;
        titleSpan.style.marginLeft = '10px';
        titleSpan.onclick = () => {
          chrome.tabs.update(tab.id, {active: true});
        };
        li.appendChild(checkbox);
        li.appendChild(titleSpan);
        tabList.appendChild(li);
      });
    });
  }

  // Gọi hàm loadTabs khi popup mở
  loadTabs();

  // Đóng tab hiện tại
  closeSelected.onclick = function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.tabs.remove(tabs[0].id);
      window.close();
    });
  };

  // Tạo nhóm tab từ các tab được chọn
  createGroup.onclick = function() {
    if (selectedTabIds.length > 0) {
      const groupName = prompt("Nhập tên nhóm:", "Nhóm Mới");
      chrome.tabs.group({tabIds: selectedTabIds}, function(groupId) {
        if (groupId !== -1) {
          chrome.tabGroups.update(groupId, {title: groupName});
          selectedTabIds = []; // Reset mảng sau khi nhóm
          loadTabs(); // Cập nhật lại danh sách
        }
      });
    } else {
      alert("Vui lòng chọn ít nhất một tab để nhóm!");
    }
  };
});