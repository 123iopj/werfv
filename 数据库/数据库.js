// 全局变量
let fontSizeLevel = 0; // 0-默认, 1-120%, 2-150%
let userInfo = {
    isLogin: false,
    username: "",
    role: "resident" // resident-居民, property-物业, admin-系统管理员
};

// DOM加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 初始化功能
    initLoginForm();
    initTabSwitch();
    initRepairModule();
    initPaymentModule();
    initInteractionModule();
    initProfileModule();
    initFontSize();
    initLogout();

    // 检查本地存储的记住密码
    checkRememberPwd();
});

// 登录表单验证与提交
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const username = document.getElementById('username');
    const password = document.getElementById('password');
    const usernameError = document.getElementById('usernameError');
    const passwordError = document.getElementById('passwordError');
    const rememberPwd = document.getElementById('rememberPwd');

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        let isValid = true;

        // 用户名验证
        if (!username.value || (username.value.length !== 11 && !/^[a-zA-Z0-9_]{4,20}$/.test(username.value))) {
            usernameError.style.display = 'block';
            isValid = false;
        } else {
            usernameError.style.display = 'none';
        }

        // 密码验证
        if (!password.value || password.value.length < 6) {
            passwordError.style.display = 'block';
            isValid = false;
        } else {
            passwordError.style.display = 'none';
        }

        if (isValid) {
            showLoading();
            // 模拟登录请求
            setTimeout(() => {
                hideLoading();
                // 保存记住密码
                if (rememberPwd.checked) {
                    localStorage.setItem('rememberPwd', JSON.stringify({
                        username: username.value,
                        password: password.value
                    }));
                } else {
                    localStorage.removeItem('rememberPwd');
                }

                // 模拟Token存储
                localStorage.setItem('token', 'mock-token-' + Date.now());
                userInfo.isLogin = true;
                userInfo.username = username.value;

                // 切换到首页
                document.getElementById('loginModule').classList.remove('active');
                document.getElementById('homeModule').classList.add('active');

                // 更新个人信息
                document.getElementById('userName').textContent = username.value;
                showToast('登录成功', 'success');
            }, 1000);
        }
    });
}

// 检查记住密码
function checkRememberPwd() {
    const rememberPwdData = localStorage.getItem('rememberPwd');
    if (rememberPwdData) {
        const { username, password } = JSON.parse(rememberPwdData);
        document.getElementById('username').value = username;
        document.getElementById('password').value = password;
        document.getElementById('rememberPwd').checked = true;
    }
}

// 标签页切换
function initTabSwitch() {
    // 全局标签页切换
    document.querySelectorAll('.tab-item').forEach(item => {
        item.addEventListener('click', function() {
            // 移除同级别标签的active类
            this.parentNode.querySelectorAll('.tab-item').forEach(sibling => {
                sibling.classList.remove('active');
            });
            // 添加当前标签的active类
            this.classList.add('active');

            // 切换对应模块
            const target = this.getAttribute('data-target');
            if (target) {
                // 隐藏同级别所有模块
                this.closest('.module').querySelectorAll('.module').forEach(module => {
                    module.classList.remove('active');
                });
                // 显示目标模块
                document.getElementById(target).classList.add('active');
            }
        });
    });
}

// 报修模块初始化
function initRepairModule() {
    const showRepairForm = document.getElementById('showRepairForm');
    const showRepairRecords = document.getElementById('showRepairRecords');
    const repairForm = document.getElementById('repairForm');
    const repairRecords = document.getElementById('repairRecords');
    const repairSubmitForm = document.getElementById('repairSubmitForm');

    // 统一设置按钮基础样式
    function setButtonBaseStyles() {
        const buttons = [showRepairForm, showRepairRecords];
        buttons.forEach(btn => {
            btn.style.padding = '8px 16px';
            btn.style.borderRadius = '4px';
            btn.style.cursor = 'pointer';
            btn.style.margin = '0 5px';
            btn.style.border = '1px solid #1677ff'; // 蓝色边框
            btn.style.outline = 'none';
            btn.style.transition = 'all 0.2s ease'; // 过渡动画
            btn.style.fontSize = '14px';
        });
    }

    // 设置按钮激活/未激活样式
    function setActiveButton(activeBtn, inactiveBtn) {
        // 激活状态：蓝色背景，白色文字
        activeBtn.style.backgroundColor = '#1677ff';
        activeBtn.style.color = 'white';

        // 未激活状态：白色背景，蓝色文字
        inactiveBtn.style.backgroundColor = 'white';
        inactiveBtn.style.color = '#1677ff';
    }

    // 初始化按钮样式（默认提交报修为激活状态）
    setButtonBaseStyles();
    setActiveButton(showRepairForm, showRepairRecords);

    // 显示报修表单
    showRepairForm.addEventListener('click', function() {
        setActiveButton(this, showRepairRecords);
        repairForm.style.display = 'block';
        repairRecords.style.display = 'none';
    });

    // 显示报修记录
    showRepairRecords.addEventListener('click', function() {
        setActiveButton(this, showRepairForm);
        repairForm.style.display = 'none';
        repairRecords.style.display = 'block';
        // 加载报修记录
        loadRepairRecords();
    });

    // 报修提交表单验证
    repairSubmitForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const repairType = document.getElementById('repairType');
        const repairDesc = document.getElementById('repairDesc');
        const repairContact = document.getElementById('repairContact');
        const repairTypeError = document.getElementById('repairTypeError');
        const repairDescError = document.getElementById('repairDescError');
        const repairContactError = document.getElementById('repairContactError');

        let isValid = true;

        // 报修类型验证
        if (!repairType.value) {
            repairTypeError.style.display = 'block';
            isValid = false;
        } else {
            repairTypeError.style.display = 'none';
        }

        // 问题描述验证
        if (!repairDesc.value || repairDesc.value.length < 10) {
            repairDescError.style.display = 'block';
            isValid = false;
        } else {
            repairDescError.style.display = 'none';
        }

        // 联系方式验证
        if (!repairContact.value || !/^1[3-9]\d{9}$/.test(repairContact.value)) {
            repairContactError.style.display = 'block';
            isValid = false;
        } else {
            repairContactError.style.display = 'none';
        }

        if (isValid) {
            showLoading();
            // 模拟提交报修
            setTimeout(() => {
                hideLoading();
                // 生成报修单号
                const repairNo = 'BX' + Date.now();
                // 切换到报修记录并更新按钮状态
                repairForm.style.display = 'none';
                repairRecords.style.display = 'block';
                setActiveButton(showRepairRecords, showRepairForm);
                // 重新加载报修记录
                loadRepairRecords();
                // 显示成功提示
                showToast(`报修提交成功，报修单号：${repairNo}，工作人员将在24小时内联系您`, 'success');
                // 重置表单
                repairSubmitForm.reset();
            }, 1000);
        }
    });

    // 筛选报修记录
    document.getElementById('filterRepair').addEventListener('click', loadRepairRecords);
}

// 加载报修记录
function loadRepairRecords() {
    showLoading();
    // 模拟加载报修记录
    setTimeout(() => {
        hideLoading();
        const repairRecordsList = document.getElementById('repairRecordsList');
        const statusFilter = document.getElementById('repairStatusFilter').value;

        // 模拟报修记录数据
        const repairRecords = [
            { id: 1, no: 'BX1741876543210', type: '水电维修', time: '2025-03-08', status: 'pending', desc: '厨房水龙头漏水' },
            { id: 2, no: 'BX1741789012345', type: '管道疏通', time: '2025-03-05', status: 'completed', desc: '卫生间下水道堵塞', result: '已疏通，费用50元' }
        ];

        // 筛选记录
        const filteredRecords = statusFilter ? repairRecords.filter(item => item.status === statusFilter) : repairRecords;

        // 渲染记录列表
        repairRecordsList.innerHTML = '';
        if (filteredRecords.length === 0) {
            repairRecordsList.innerHTML = '<div style="text-align: center; padding: 20px;">暂无报修记录</div>';
            return;
        }

        filteredRecords.forEach(record => {
            const statusText = {
                'pending': '待处理',
                'processing': '处理中',
                'completed': '已完成',
                'cancelled': '已取消'
            }[record.status];

            const statusClass = {
                'pending': 'var(--primary)',
                'processing': 'orange',
                'completed': 'var(--success)',
                'cancelled': 'var(--gray)'
            }[record.status];

            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h4>报修单号：${record.no}</h4>
                <div style="margin: 10px 0;">
                    <p><strong>报修类型：</strong>${record.type}</p>
                    <p><strong>提交时间：</strong>${record.time}</p>
                    <p><strong>处理状态：</strong><span style="color: ${statusClass};">${statusText}</span></p>
                    <p><strong>问题描述：</strong>${record.desc}</p>
                    ${record.result ? `<p><strong>处理结果：</strong>${record.result}</p>` : ''}
                </div>
                ${record.status === 'pending' ?
                `<button class="btn btn-danger cancelRepairBtn" data-id="${record.id}">取消报修</button>` : ''}
            `;
            repairRecordsList.appendChild(card);
        });

        // 绑定取消报修事件
        document.querySelectorAll('.cancelRepairBtn').forEach(btn => {
            btn.addEventListener('click', function() {
                if (confirm('确定要取消该报修吗？')) {
                    showLoading();
                    setTimeout(() => {
                        hideLoading();
                        loadRepairRecords();
                        showToast('报修已取消', 'success');
                    }, 500);
                }
            });
        });
    }, 800);
}

// 缴费模块初始化
function initPaymentModule() {
    // 绑定缴费按钮事件
    document.querySelectorAll('.payBtn').forEach(btn => {
        btn.addEventListener('click', function() {
            const billId = this.getAttribute('data-bill-id');
            showPaymentModal(billId);
        });
    });
}

// 显示支付弹窗
function showPaymentModal(billId) {
    if (confirm('请选择支付方式：\n1. 微信支付\n2. 支付宝支付')) {
        showLoading();
        // 模拟支付流程
        setTimeout(() => {
            hideLoading();
            showToast('缴费成功，已生成电子凭证', 'success');
            // 更新账单状态
            const billItem = document.querySelector(`.payBtn[data-bill-id="${billId}"]`).closest('.bill-item');
            billItem.classList.remove('overdue');
            billItem.classList.add('paid');
            billItem.querySelector('.bill-amount').style.color = 'var(--success)';
            billItem.innerHTML = billItem.innerHTML.replace('立即缴费', '查看凭证');
        }, 1500);
    }
}

// 邻里互动模块初始化
function initInteractionModule() {
    const publishBtn = document.getElementById('publishInteractionBtn');
    const publishForm = document.getElementById('interactionPublishForm');
    const interactionForm = document.getElementById('interactionForm');

    // 显示发布表单
    publishBtn.addEventListener('click', function() {
        publishForm.style.display = publishForm.style.display === 'block' ? 'none' : 'block';
    });

    // 互动发布表单验证
    interactionForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const interactionType = document.getElementById('interactionType');
        const interactionTitle = document.getElementById('interactionTitle');
        const interactionContent = document.getElementById('interactionContent');
        const interactionTypeError = document.getElementById('interactionTypeError');
        const interactionTitleError = document.getElementById('interactionTitleError');
        const interactionContentError = document.getElementById('interactionContentError');

        let isValid = true;

        // 类型验证
        if (!interactionType.value) {
            interactionTypeError.style.display = 'block';
            isValid = false;
        } else {
            interactionTypeError.style.display = 'none';
        }

        // 标题验证
        if (!interactionTitle.value || interactionTitle.value.length > 50) {
            interactionTitleError.style.display = 'block';
            isValid = false;
        } else {
            interactionTitleError.style.display = 'none';
        }

        // 内容验证
        if (!interactionContent.value) {
            interactionContentError.style.display = 'block';
            isValid = false;
        } else {
            interactionContentError.style.display = 'none';
        }

        if (isValid) {
            showLoading();
            // 模拟发布互动
            setTimeout(() => {
                hideLoading();
                publishForm.style.display = 'none';
                showToast('互动发布成功', 'success');
                // 重置表单
                interactionForm.reset();
                // 刷新互动列表（模拟）
            }, 1000);
        }
    });

    // 点赞功能
    document.querySelectorAll('.likeBtn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            // 模拟点赞请求
            // 注：axios需要引入，若未引入可注释此部分或替换为fetch
            try {
                axios.post('/api/interaction/like', { id: id })
                    .then(() => {
                        // 更新点赞数
                        const text = this.textContent;
                        const count = parseInt(text.match(/\d+/)[0]) + 1;
                        this.innerHTML = `<i class="fas fa-thumbs-up"></i> ${count}个赞`;
                        this.style.color = 'var(--primary)';
                    })
                    .catch(() => {
                        showToast('点赞失败，请重试', 'error');
                    });
            } catch (e) {
                // 兼容未引入axios的情况
                const text = this.textContent;
                const count = parseInt(text.match(/\d+/)[0]) + 1;
                this.innerHTML = `<i class="fas fa-thumbs-up"></i> ${count}个赞`;
                this.style.color = '#1677ff';
                showToast('点赞成功', 'success');
            }
        });
    });
}

// 个人中心模块初始化
function initProfileModule() {
    const viewMessagesBtn = document.getElementById('viewMessagesBtn');
    const messagesList = document.getElementById('messagesList');

    // 查看消息
    viewMessagesBtn.addEventListener('click', function() {
        messagesList.style.display = messagesList.style.display === 'block' ? 'none' : 'block';
    });

    // 修改密码按钮
    document.getElementById('changePwdBtn').addEventListener('click', function() {
        const oldPwd = prompt('请输入原密码：');
        if (!oldPwd) return;

        const newPwd = prompt('请输入新密码（不少于6位，包含字母和数字）：');
        if (!newPwd || newPwd.length < 6 || !/[a-zA-Z]/.test(newPwd) || !/\d/.test(newPwd)) {
            showToast('新密码格式不符合要求', 'error');
            return;
        }

        const confirmPwd = prompt('请确认新密码：');
        if (newPwd !== confirmPwd) {
            showToast('两次输入的密码不一致', 'error');
            return;
        }

        showLoading();
        // 模拟修改密码
        setTimeout(() => {
            hideLoading();
            showToast('密码修改成功，请重新登录', 'success');
            // 退出登录
            logout();
        }, 1000);
    });

    // 绑定房屋按钮
    document.getElementById('bindHouseBtn').addEventListener('click', function() {
        const houseNo = prompt('请输入房屋编号：');
        if (!houseNo) return;

        showLoading();
        // 模拟绑定房屋
        setTimeout(() => {
            hideLoading();
            document.getElementById('houseInfo').textContent = `XX小区${houseNo}`;
            showToast('房屋绑定成功', 'success');
        }, 800);
    });
}

// 字体大小调整
function initFontSize() {
    const fontSizeBtn = document.getElementById('fontSizeBtn');
    fontSizeBtn.addEventListener('click', function() {
        fontSizeLevel = (fontSizeLevel + 1) % 3;

        // 移除所有字体类
        document.body.classList.remove('font-large', 'font-larger');

        // 添加对应字体类
        if (fontSizeLevel === 1) {
            document.body.classList.add('font-large');
            showToast('字体已放大至120%', 'success');
        } else if (fontSizeLevel === 2) {
            document.body.classList.add('font-larger');
            showToast('字体已放大至150%', 'success');
        } else {
            showToast('字体已恢复默认大小', 'success');
        }
    });
}

// 退出登录
function initLogout() {
    document.getElementById('logoutBtn').addEventListener('click', logout);
}

function logout() {
    if (confirm('确定要退出登录吗？')) {
        // 清除登录状态
        localStorage.removeItem('token');
        userInfo.isLogin = false;

        // 切换到登录页面
        document.getElementById('homeModule').classList.remove('active');
        document.getElementById('loginModule').classList.add('active');

        showToast('已退出登录', 'success');
    }
}

// 显示加载状态
function showLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'block';
    } else {
        // 兼容没有loading元素的情况
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading';
        loadingDiv.style.position = 'fixed';
        loadingDiv.style.top = '0';
        loadingDiv.style.left = '0';
        loadingDiv.style.width = '100%';
        loadingDiv.style.height = '100%';
        loadingDiv.style.backgroundColor = 'rgba(255,255,255,0.8)';
        loadingDiv.style.display = 'flex';
        loadingDiv.style.justifyContent = 'center';
        loadingDiv.style.alignItems = 'center';
        loadingDiv.style.zIndex = '9999';
        loadingDiv.innerHTML = '<div>加载中...</div>';
        document.body.appendChild(loadingDiv);
    }
}

// 隐藏加载状态
function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
    }
}

// 显示提示框
function showToast(message, type = 'success') {
    let toast = document.getElementById('toast');
    if (!toast) {
        // 创建toast元素（如果不存在）
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.style.position = 'fixed';
        toast.style.top = '20px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.padding = '10px 20px';
        toast.style.borderRadius = '4px';
        toast.style.color = 'white';
        toast.style.zIndex = '9999';
        toast.style.display = 'none';
        toast.style.transition = 'opacity 0.3s ease';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.className = 'toast';
    // 设置样式
    if (type === 'success') {
        toast.style.backgroundColor = '#52c41a'; // 成功绿色
    } else {
        toast.style.backgroundColor = '#ff4d4f'; // 错误红色
    }
    toast.style.display = 'block';

    // 3秒后隐藏
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            toast.style.display = 'none';
            toast.style.opacity = '1';
        }, 300);
    }, 3000);
}

// 错误处理
window.addEventListener('error', function(e) {
    console.error('发生错误：', e.error);
    showToast('系统出错，请稍后重试', 'error');
});

// 网络状态检测
window.addEventListener('online', function() {
    showToast('网络已恢复', 'success');
});

window.addEventListener('offline', function() {
    showToast('网络已断开，请检查网络连接', 'error');
});