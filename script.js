// 四只小猪御膳房 - 网页版

// 全局变量
let dishes = [];
let orders = [];
let selectedDishes = [];
let currentEditId = null;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initEventListeners();
    renderDishes();
    renderOrders();
    loadBanner();
});

// 加载数据
function loadData() {
    dishes = JSON.parse(localStorage.getItem('dishes')) || [];
    orders = JSON.parse(localStorage.getItem('orders')) || [];

    // 初始化示例数据
    if (dishes.length === 0) {
        dishes = [
            {
                id: 1,
                name: '红烧肉',
                category: '荤菜',
                image: '',
                description: '经典家常菜，肥而不腻',
                ingredients: ['五花肉', '生抽', '老抽', '冰糖', '料酒']
            },
            {
                id: 2,
                name: '清炒时蔬',
                category: '素菜',
                image: '',
                description: '简单又美味，健康首选',
                ingredients: ['青菜', '蒜末', '盐']
            }
        ];
        localStorage.setItem('dishes', JSON.stringify(dishes));
    }
}

// 初始化事件监听
function initEventListeners() {
    // 导航切换
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));

            this.classList.add('active');
            const tabId = this.dataset.tab;
            document.getElementById(tabId).classList.add('active');

            if (tabId === 'dishes') {
                renderDishManagement();
            } else if (tabId === 'chef') {
                renderOrders();
            } else {
                renderDishes();
            }
        });
    });

    // Banner上传
    document.getElementById('banner').addEventListener('click', uploadBanner);

    // 分类筛选
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderDishes(this.dataset.category);
        });
    });

    // 下单按钮
    document.getElementById('submit-order').addEventListener('click', submitOrder);

    // 添加菜品按钮
    document.getElementById('add-dish').addEventListener('click', showAddDishModal);

    // 弹窗关闭
    document.querySelectorAll('.modal-overlay, .close-btn, .cancel-btn').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });

    // 菜品表单提交
    document.getElementById('dish-form').addEventListener('submit', saveDish);

    // 添加食材
    document.getElementById('ingredients-inputs').addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-ingredient')) {
            e.target.closest('.ingredient-input-item').remove();
        }
    });

    document.querySelector('.add-ingredient').addEventListener('click', addIngredientInput);

    // 厨师工作台筛选
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderOrders(this.dataset.status);
        });
    });

    // 显示食材清单
    document.getElementById('show-ingredients').addEventListener('click', showIngredientsSummary);

    // 食材清单弹窗关闭
    document.querySelector('#ingredients-modal .confirm-btn').addEventListener('click', closeModals);
}

// 加载Banner
function loadBanner() {
    const bannerImage = localStorage.getItem('bannerImage');
    if (bannerImage) {
        document.getElementById('banner-img').src = bannerImage;
        document.getElementById('banner-img').style.display = 'block';
        document.getElementById('banner-placeholder').style.display = 'none';
    }
}

// 上传Banner
function uploadBanner() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const imageData = e.target.result;
                localStorage.setItem('bannerImage', imageData);

                document.getElementById('banner-img').src = imageData;
                document.getElementById('banner-img').style.display = 'block';
                document.getElementById('banner-placeholder').style.display = 'none';

                showToast('Banner上传成功');
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

// 渲染菜品列表（点菜页）
function renderDishes(category = 'all') {
    const dishList = document.getElementById('dish-list');
    let filteredDishes = category === 'all' ? dishes : dishes.filter(d => d.category === category);

    dishList.innerHTML = filteredDishes.map(dish => `
        <div class="dish-card ${selectedDishes.some(d => d.id === dish.id) ? 'selected' : ''}" data-id="${dish.id}">
            <img src="${dish.image || 'https://via.placeholder.com/300x200?text=' + dish.name}" alt="${dish.name}" class="dish-image">
            <div class="dish-info">
                <div class="dish-name">${dish.name}</div>
                <div class="dish-category-tag">${dish.category}</div>
                <div class="dish-description">${dish.description || ''}</div>
            </div>
            <div class="dish-checkbox">
                <input type="checkbox" ${selectedDishes.some(d => d.id === dish.id) ? 'checked' : ''} data-id="${dish.id}">
                <span>${selectedDishes.some(d => d.id === dish.id) ? '已选择' : '选择'}</span>
            </div>
        </div>
    `).join('');

    // 绑定点击事件
    dishList.querySelectorAll('.dish-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (e.target.type !== 'checkbox') {
                const checkbox = this.querySelector('input[type="checkbox"]');
                checkbox.checked = !checkbox.checked;
                toggleDishSelection(parseInt(this.dataset.id), checkbox.checked);
            }
        });

        const checkbox = card.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', function(e) {
            e.stopPropagation();
            toggleDishSelection(parseInt(this.dataset.id), this.checked);
        });
    });

    updateSelectedCount();
}

// 切换菜品选择状态
function toggleDishSelection(id, selected) {
    if (selected) {
        const dish = dishes.find(d => d.id === id);
        if (dish) {
            selectedDishes.push(dish);
        }
    } else {
        selectedDishes = selectedDishes.filter(d => d.id !== id);
    }

    document.querySelectorAll('.dish-card').forEach(card => {
        if (parseInt(card.dataset.id) === id) {
            card.classList.toggle('selected', selected);
        }
    });

    updateSelectedCount();
}

// 更新已选数量
function updateSelectedCount() {
    document.getElementById('selected-count').textContent = selectedDishes.length;
    document.getElementById('selected-bar').style.display = selectedDishes.length > 0 ? 'flex' : 'none';
}

// 提交订单
function submitOrder() {
    if (selectedDishes.length === 0) {
        showToast('请至少选择一道菜');
        return;
    }

    if (confirm(`您选择了 ${selectedDishes.length} 道菜，确定提交吗？`)) {
        const newOrder = {
            id: Date.now(),
            orderNo: 'ORD' + Date.now(),
            dishes: [...selectedDishes],
            status: 'pending',
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString()
        };

        orders.unshift(newOrder);
        localStorage.setItem('orders', JSON.stringify(orders));

        selectedDishes = [];
        renderDishes();
        showToast('下单成功');

        // 切换到厨师工作台
        setTimeout(() => {
            document.querySelector('.nav-item[data-tab="chef"]').click();
        }, 1000);
    }
}

// 渲染菜品管理列表
function renderDishManagement() {
    const list = document.getElementById('dishes-management-list');

    if (dishes.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🍳</div>
                <div class="empty-text">暂无菜品，快去添加吧！</div>
            </div>
        `;
        return;
    }

    list.innerHTML = dishes.map(dish => `
        <div class="dish-management-item">
            <div class="dish-management-header">
                <img src="${dish.image || 'https://via.placeholder.com/150x150?text=' + dish.name}" alt="${dish.name}" class="dish-management-image">
                <div class="dish-management-info">
                    <div class="dish-management-name">${dish.name}</div>
                    <div class="dish-category-tag">${dish.category}</div>
                    <div style="margin-top: 10px; font-size: 14px; color: #666;">${dish.description || ''}</div>
                </div>
            </div>
            ${dish.ingredients && dish.ingredients.length > 0 ? `
                <div class="ingredients-section">
                    <div class="ingredients-title">所需食材:</div>
                    <div class="ingredients-tags">
                        ${dish.ingredients.map(ing => `<span class="ingredient-tag">${ing}</span>`).join('')}
                    </div>
                </div>
            ` : ''}
            <div class="dish-actions">
                <button class="action-btn edit" onclick="editDish(${dish.id})">编辑</button>
                <button class="action-btn delete" onclick="deleteDish(${dish.id})">删除</button>
            </div>
        </div>
    `).join('');
}

// 显示添加菜品弹窗
function showAddDishModal() {
    currentEditId = null;
    document.getElementById('modal-title').textContent = '添加菜品';
    document.getElementById('dish-form').reset();
    document.getElementById('image-preview').innerHTML = '<span>暂无图片</span>';
    document.getElementById('ingredients-inputs').innerHTML = `
        <div class="ingredient-input-item">
            <input type="text" class="ingredient-input" placeholder="食材名称">
            <button type="button" class="remove-ingredient">&times;</button>
        </div>
    `;
    document.getElementById('dish-modal').classList.add('active');
}

// 编辑菜品
function editDish(id) {
    currentEditId = id;
    const dish = dishes.find(d => d.id === id);

    if (dish) {
        document.getElementById('modal-title').textContent = '编辑菜品';
        document.getElementById('dish-name').value = dish.name;
        document.getElementById('dish-category').value = dish.category;
        document.getElementById('dish-description').value = dish.description || '';

        if (dish.image) {
            document.getElementById('image-preview').innerHTML = `<img src="${dish.image}" alt="${dish.name}">`;
        } else {
            document.getElementById('image-preview').innerHTML = '<span>暂无图片</span>';
        }

        document.getElementById('ingredients-inputs').innerHTML = (dish.ingredients || ['']).map(ing => `
            <div class="ingredient-input-item">
                <input type="text" class="ingredient-input" value="${ing}" placeholder="食材名称">
                <button type="button" class="remove-ingredient">&times;</button>
            </div>
        `).join('');

        document.getElementById('dish-modal').classList.add('active');
    }
}

// 保存菜品
function saveDish(e) {
    e.preventDefault();

    const name = document.getElementById('dish-name').value.trim();
    const category = document.getElementById('dish-category').value;
    const description = document.getElementById('dish-description').value.trim();
    const ingredients = Array.from(document.querySelectorAll('.ingredient-input'))
        .map(input => input.value.trim())
        .filter(val => val !== '');

    if (!name) {
        showToast('请输入菜品名称');
        return;
    }

    if (!category) {
        showToast('请选择菜品分类');
        return;
    }

    const imageInput = document.getElementById('dish-image');
    let imageData = '';

    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            imageData = e.target.result;
            saveDishData(name, category, imageData, description, ingredients);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        if (currentEditId) {
            const existingDish = dishes.find(d => d.id === currentEditId);
            imageData = existingDish ? existingDish.image : '';
        }
        saveDishData(name, category, imageData, description, ingredients);
    }
}

// 保存菜品数据
function saveDishData(name, category, image, description, ingredients) {
    if (currentEditId) {
        // 编辑模式
        const dish = dishes.find(d => d.id === currentEditId);
        if (dish) {
            dish.name = name;
            dish.category = category;
            dish.image = image;
            dish.description = description;
            dish.ingredients = ingredients;
            showToast('修改成功');
        }
    } else {
        // 新增模式
        const newDish = {
            id: Date.now(),
            name,
            category,
            image,
            description,
            ingredients
        };
        dishes.push(newDish);
        showToast('添加成功');
    }

    localStorage.setItem('dishes', JSON.stringify(dishes));
    closeModals();
    renderDishManagement();
    renderDishes();
}

// 删除菜品
function deleteDish(id) {
    if (confirm('确定要删除这道菜吗？')) {
        dishes = dishes.filter(d => d.id !== id);
        localStorage.setItem('dishes', JSON.stringify(dishes));
        renderDishManagement();
        renderDishes();
        showToast('删除成功');
    }
}

// 添加食材输入框
function addIngredientInput() {
    const container = document.getElementById('ingredients-inputs');
    const newItem = document.createElement('div');
    newItem.className = 'ingredient-input-item';
    newItem.innerHTML = `
        <input type="text" class="ingredient-input" placeholder="食材名称">
        <button type="button" class="remove-ingredient">&times;</button>
    `;
    container.appendChild(newItem);
}

// 图片预览
document.getElementById('dish-image').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('image-preview').innerHTML = `<img src="${e.target.result}" alt="预览">`;
        };
        reader.readAsDataURL(file);
    }
});

// 渲染订单列表
function renderOrders(status = 'all') {
    const ordersList = document.getElementById('orders-list');
    let filteredOrders = status === 'all' ? orders : orders.filter(o => o.status === status);

    if (filteredOrders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <div class="empty-text">暂无订单</div>
            </div>
        `;
        return;
    }

    ordersList.innerHTML = filteredOrders.map(order => `
        <div class="order-item">
            <div class="order-header">
                <div class="order-number">订单号: ${order.orderNo}</div>
                <div class="order-status status-${order.status}">
                    ${order.status === 'pending' ? '待制作' : order.status === 'cooking' ? '制作中' : '已完成'}
                </div>
            </div>
            <div class="order-time">${formatTime(order.createTime)}</div>
            <div class="order-dishes">
                ${order.dishes.map(dish => `
                    <div class="order-dish">
                        <div class="order-dish-name">${dish.name}</div>
                        <div class="order-dish-ingredients">
                            ${dish.ingredients && dish.ingredients.length > 0 ? '食材: ' + dish.ingredients.join('、') : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="order-actions">
                ${order.status === 'pending' ? `
                    <button class="order-action-btn cooking" onclick="updateOrderStatus(${order.id}, 'cooking')">开始制作</button>
                ` : ''}
                ${order.status === 'cooking' ? `
                    <button class="order-action-btn complete" onclick="updateOrderStatus(${order.id}, 'completed')">完成订单</button>
                ` : ''}
                <button class="order-action-btn delete" onclick="deleteOrder(${order.id})">删除订单</button>
            </div>
        </div>
    `).join('');

    updateIngredientsButton();
}

// 更新订单状态
function updateOrderStatus(id, status) {
    const order = orders.find(o => o.id === id);
    if (order) {
        order.status = status;
        order.updateTime = new Date().toISOString();
        localStorage.setItem('orders', JSON.stringify(orders));
        renderOrders();
        showToast('状态已更新');
    }
}

// 删除订单
function deleteOrder(id) {
    if (confirm('确定要删除这个订单吗？')) {
        orders = orders.filter(o => o.id !== id);
        localStorage.setItem('orders', JSON.stringify(orders));
        renderOrders();
        showToast('删除成功');
    }
}

// 更新食材按钮显示
function updateIngredientsButton() {
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'cooking');
    document.getElementById('show-ingredients').style.display = pendingOrders.length > 0 ? 'flex' : 'none';
}

// 显示食材清单
function showIngredientsSummary() {
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'cooking');
    const ingredientMap = {};

    pendingOrders.forEach(order => {
        order.dishes.forEach(dish => {
            if (dish.ingredients && dish.ingredients.length > 0) {
                dish.ingredients.forEach(ing => {
                    if (!ingredientMap[ing]) {
                        ingredientMap[ing] = {
                            name: ing,
                            count: 0,
                            dishes: []
                        };
                    }
                    ingredientMap[ing].count++;
                    if (!ingredientMap[ing].dishes.includes(dish.name)) {
                        ingredientMap[ing].dishes.push(dish.name);
                    }
                });
            }
        });
    });

    const ingredientsList = document.getElementById('ingredients-summary');
    const ingredients = Object.values(ingredientMap);

    if (ingredients.length === 0) {
        ingredientsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-text">暂无需要的食材</div>
            </div>
        `;
    } else {
        ingredientsList.innerHTML = ingredients.map(ing => `
            <div class="ingredient-summary-item">
                <div class="ingredient-info">
                    <div class="ingredient-name">${ing.name}</div>
                    <div class="ingredient-count">(${ing.count}道菜需要)</div>
                </div>
                <div class="dish-names">用于: ${ing.dishes.join('、')}</div>
            </div>
        `).join('');
    }

    document.getElementById('ingredients-modal').classList.add('active');
}

// 关闭弹窗
function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
}

// 格式化时间
function formatTime(isoString) {
    const date = new Date(isoString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours().toString().padStart(2, '0');
    const minute = date.getMinutes().toString().padStart(2, '0');
    return `${month}月${day}日 ${hour}:${minute}`;
}

// 显示提示
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}
