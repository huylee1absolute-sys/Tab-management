document.addEventListener('DOMContentLoaded', function() {
  const tabList = document.getElementById('tabList');
  const closeSelected = document.getElementById('closeSelected');
  const createGroup = document.getElementById('createGroup');
  const notification = document.getElementById('notification');
  const addTab = document.getElementById('addTab');

  // Liệt kê tất cả tab đang mở
  chrome.tabs.query({}, function(tabs) {
    if (tabs.length > 20) {
      notification.style.display = 'block';
      notification.textContent = 'Cảnh báo: Số tab vượt quá 20!';
    }
    tabs.forEach(tab => {
      const li = document.createElement('li');
      li.textContent = tab.title;
      li.onclick = () => {
        // Chuyển sang tab được chọn
        chrome.tabs.update(tab.id, {active: true});
      };
      tabList.appendChild(li);
    });
  });

  // Đóng tab hiện tại
  closeSelected.onclick = function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.tabs.remove(tabs[0].id);
      window.close(); // Đóng popup sau khi đóng tab
    });
  };
  // Tạo nhóm tab
    createGroup.onclick = function() {
    const groupName = prompt("Đánh dấu Tag:", "Tag Mới");
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.tabs.group({tabIds: tabs.map(t => t.id)}, function(groupId) {
        if (groupId !== -1) {
          chrome.tabGroups.update(groupId, {title: groupName});
        }
      });
    });
  };
  // Thêm tab mới
  addTab.onclick = function() {
    chrome.tabs.create({url: 'https://www.google.com'}); 
    // Bạn có thể thay link mặc định, hoặc để url: 'chrome://newtab/' để mở tab trắng
  };
});