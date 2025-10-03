document.addEventListener('DOMContentLoaded', function() {
  const tabList = document.getElementById('tabList');
  const closeSelected = document.getElementById('closeSelected');
  const createGroup = document.getElementById('createGroup');
  const notification = document.getElementById('notification');
  let selectedTabIds = []; // Mảng lưu ID của tab được chọn

  // Hàm lấy tên nhóm dựa trên groupId
  function getGroupTitle(groupId, callback) {
    if (groupId === -1) {
      callback(null); // Không thuộc nhóm
      return;
    }
    chrome.tabGroups.get(groupId, function(group) {
      if (chrome.runtime.lastError) {
        callback(null); // Lỗi hoặc không tìm thấy nhóm
      } else {
        callback(group.title);
      }
    });
  }

  // Liệt kê tất cả tab đang mở với checkbox và chỉ báo nhóm
  function loadTabs() {
    tabList.innerHTML = '';
    chrome.tabs.query({}, function(tabs) {
      if (tabs.length > 20) {
        notification.style.display = 'block';
        notification.textContent = 'Cảnh báo: Số tab vượt quá 20!';
      }
      tabs.forEach(tab => {
        const li = document.createElement('li');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.dataset.tabId = tab.id; // Lưu ID tab vào thuộc tính data
        checkbox.onchange = function() {
          const tabId = parseInt(this.dataset.tabId);
          if (this.checked) {
            selectedTabIds.push(tabId); // Thêm ID nếu được tích
          } else {
            selectedTabIds = selectedTabIds.filter(id => id !== tabId); // Xóa ID nếu bỏ tích
          }
        };
        const titleSpan = document.createElement('span');
        titleSpan.textContent = tab.title;
        titleSpan.style.marginLeft = '10px';
        titleSpan.onclick = () => {
          chrome.tabs.update(tab.id, {active: true});
        };

        // Kiểm tra và thêm chỉ báo tag
        chrome.tabs.get(tab.id, function(currentTab) {
          if (currentTab.groupId > 0) {
            getGroupTitle(currentTab.groupId, function(groupTitle) {
              if (groupTitle) {
                const tagSpan = document.createElement('span');
                tagSpan.textContent = ` (Tag: ${groupTitle})`;
                tagSpan.className = 'tag-indicator'; // Sử dụng class để style
                tagSpan.style.color = 'red';
                titleSpan.appendChild(tagSpan);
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
    });
  }

  // Gọi hàm loadTabs khi popup mở
  loadTabs();

  // Đóng tab hiện tại
  closeSelected.onclick = function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs.length > 0) {
        chrome.tabs.remove(tabs[0].id);
        window.close();
      }
    });
  };

  // Đánh dấu tag cho nhiều tab
  createGroup.onclick = function() {
    if (selectedTabIds.length > 0 && selectedTabIds.length < 100) {
      const groupName = prompt("Đánh dấu Tag:", "Tag Mới");
      if (groupName) {
        chrome.tabs.group({tabIds: selectedTabIds}, function(groupId) {
          if (groupId !== -1) {
            chrome.tabGroups.update(groupId, {title: groupName});
            selectedTabIds = []; // Reset mảng sau khi đánh dấu
            loadTabs(); // Cập nhật lại danh sách với chỉ báo tag
          } else {
            alert("Lỗi: Không thể tạo nhóm tag!");
          }
        });
      }
    } else if (selectedTabIds.length === 0) {
      alert("Vui lòng chọn ít nhất một tab để đánh dấu!");
    } else {
      alert("Số tab chọn quá nhiều! Vui lòng chọn ít hơn 100 tab.");
    }
  };
});