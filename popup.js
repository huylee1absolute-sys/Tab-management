document.addEventListener('DOMContentLoaded', function() {
  const tabList = document.getElementById('tabList');
  const closeSelected = document.getElementById('closeSelected');

  // Liệt kê tất cả tab đang mở
  chrome.tabs.query({}, function(tabs) {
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
});