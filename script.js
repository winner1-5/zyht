// 电子合同生成系统 JavaScript

class ElectronicContractSystem {
    constructor() {
        this.currentUser = null;
        this.currentContract = null;
        this.signatureCanvas = null;
        this.signatureCtx = null;
        this.isDrawing = false;
        this.signatureData = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initSignatureCanvas();
    }

    setupEventListeners() {
        // 表单提交事件
        document.getElementById('user-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        // 签名画布事件
        this.signatureCanvas = document.getElementById('signature-canvas');
        this.signatureCtx = this.signatureCanvas.getContext('2d');
        
        // 签名控制按钮
        document.getElementById('clear-signature').addEventListener('click', () => {
            this.clearSignature();
        });

        document.getElementById('save-signature').addEventListener('click', () => {
            this.saveSignature();
        });

        // 下载合同按钮
        document.getElementById('download-contract').addEventListener('click', () => {
            this.downloadContract();
        });

        // 生成新合同按钮
        document.getElementById('generate-new').addEventListener('click', () => {
            this.generateNewContract();
        });
    }

    initSignatureCanvas() {
        if (!this.signatureCanvas) return;

        // 设置画布样式
        this.signatureCtx.strokeStyle = '#2d3748';
        this.signatureCtx.lineWidth = 2;
        this.signatureCtx.lineCap = 'round';
        this.signatureCtx.lineJoin = 'round';

        // 鼠标事件
        this.signatureCanvas.addEventListener('mousedown', (e) => {
            this.startDrawing(e);
        });

        this.signatureCanvas.addEventListener('mousemove', (e) => {
            this.draw(e);
        });

        this.signatureCanvas.addEventListener('mouseup', () => {
            this.stopDrawing();
        });

        this.signatureCanvas.addEventListener('mouseout', () => {
            this.stopDrawing();
        });

        // 触摸事件（移动端支持）
        this.signatureCanvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousedown', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.signatureCanvas.dispatchEvent(mouseEvent);
        });

        this.signatureCanvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousemove', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.signatureCanvas.dispatchEvent(mouseEvent);
        });

        this.signatureCanvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            const mouseEvent = new MouseEvent('mouseup', {});
            this.signatureCanvas.dispatchEvent(mouseEvent);
        });
    }

    startDrawing(e) {
        this.isDrawing = true;
        const rect = this.signatureCanvas.getBoundingClientRect();
        this.signatureCtx.beginPath();
        this.signatureCtx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    }

    draw(e) {
        if (!this.isDrawing) return;
        
        const rect = this.signatureCanvas.getBoundingClientRect();
        this.signatureCtx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        this.signatureCtx.stroke();
    }

    stopDrawing() {
        this.isDrawing = false;
        this.signatureCtx.beginPath();
    }

    clearSignature() {
        this.signatureCtx.clearRect(0, 0, this.signatureCanvas.width, this.signatureCanvas.height);
        this.signatureData = null;
    }

    saveSignature() {
        // 检查画布是否有内容
        const imageData = this.signatureCtx.getImageData(0, 0, this.signatureCanvas.width, this.signatureCanvas.height);
        const data = imageData.data;
        let hasContent = false;
        
        // 检查是否有非透明像素
        for (let i = 3; i < data.length; i += 4) {
            if (data[i] > 0) { // alpha值大于0表示有内容
                hasContent = true;
                break;
            }
        }
        
        if (!hasContent) {
            alert('请先进行签名');
            return;
        }
        
        this.signatureData = this.signatureCanvas.toDataURL('image/png');
        document.getElementById('signature-time').textContent = new Date().toLocaleString('zh-CN');
        alert('签名已保存');
    }

    handleFormSubmit() {
        const formData = new FormData(document.getElementById('user-form'));
        const userData = {
            name: formData.get('name'),
            phone: formData.get('phone')
        };

        // 验证手机号格式
        if (!this.validatePhone(userData.phone)) {
            alert('请输入正确的11位手机号码');
            return;
        }

        this.currentUser = userData;
        this.generateContract(userData);
    }

    validatePhone(phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        return phoneRegex.test(phone);
    }

    generateContract(userData) {
        // 生成合同ID
        const contractId = 'EC' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
        const contractDate = new Date().toLocaleString('zh-CN');

        // 更新合同信息
        document.getElementById('contract-id').textContent = contractId;
        document.getElementById('contract-date').textContent = contractDate;
        document.getElementById('signer-name').textContent = userData.name;

        // 生成合同内容
        const contractContent = this.createContractContent(userData, contractId, contractDate);
        document.getElementById('contract-content').innerHTML = contractContent;

        // 显示合同区域
        document.getElementById('form-section').style.display = 'none';
        document.getElementById('contract-section').style.display = 'block';

        // 保存合同数据
        this.currentContract = {
            id: contractId,
            date: contractDate,
            user: userData,
            content: contractContent
        };

        // 滚动到合同区域
        document.getElementById('contract-section').scrollIntoView({ behavior: 'smooth' });
    }

    createContractContent(userData, contractId, contractDate) {
        return `
            <h3>栀子树五年种植维护管理协议</h3>
            
            <p><strong>甲方（委托方）：</strong> 栀语科技(杭州)有限公司</p>
            <p><strong>地址：</strong> 杭州市拱墅区莫干山路1243号星尚发展大厦a座 602</p>
            <p><strong>乙方（委托方）：</strong> ${userData.name}</p>
            <p><strong>联系电话：</strong> ${userData.phone}</p>
            
            <div class="highlight">
                <h4>协议内容</h4>
                <p>乙方自愿通过一次性付费的方式在甲方基地认养栀子树，并委托甲方进行维护管理。</p>
                
                <h4>认养详情</h4>
                <p>乙方认养栀子树数量：<span id="tree-count">1</span> 株</p>
                <p>对应编号：<span id="tree-serial">GZ${contractId.substring(2, 8)}</span></p>
                
                <h4>协议条款</h4>
                <p><strong>一、总费用</strong></p>
                <p>总费用：人民币 <span id="total-amount">伍仟元整</span>（￥5,000.00）</p>
                
                <p><strong>二、种植地址</strong></p>
                <p>甲方种植基地：浙江省杭州市余杭区仁和街道花园村</p>
                
                <p><strong>三、维护期限</strong></p>
                <p>维护管理期限为五年，自本协议签署之日起生效，由甲方负责栀子树生长维护。</p>
                
                <p><strong>四、委托维护期间权益（每株）</strong></p>
                <p><strong>1. 文旅权益：</strong></p>
                <ul>
                    <li>栀子花园五年文旅卡一张，可免费进入栀子花园</li>
                    <li>使用基础文旅设施（帐篷、非遗体验、宠物投喂）</li>
                </ul>
                
                <p><strong>2. 实物权益：</strong></p>
                <ul>
                    <li>第一年：栀子产品礼品包一份（价值1500元）</li>
                    <li>第2-5年：每年栀子油1斤，线上领取，单件包邮，72小时内发货（新疆、西藏、内蒙古、青海除外）</li>
                </ul>
                
                <p><strong>3. RWA数据包：</strong></p>
                <ul>
                    <li>赠送栀子花树RWA数据包一个，发行价200元/株</li>
                    <li>RWA数据包可交易，交易收益归认养人所有</li>
                </ul>
                
                <p><strong>五、委托期满后归属</strong></p>
                <p>五年期满后，栀子树归甲方所有，后续合作可协商。</p>
                
                <p><strong>六、监督权</strong></p>
                <p>乙方在期间可随时到甲方产业基地查看自己的栀子树。</p>
                
                <p><strong>七、不可抗力</strong></p>
                <p>如遇不可抗力，甲方将补偿乙方剩余实物权益。</p>
                
                <p><strong>八、继承</strong></p>
                <p>如乙方遭遇意外伤害或死亡，本协议可由其法定继承人继承。</p>
                
                <p><strong>九、争议解决</strong></p>
                <p>未尽事宜协商解决，协商不成可向法院申请仲裁，仲裁结果终局。</p>
                
                <p><strong>十、协议生效</strong></p>
                <p>1. 本协议自甲乙双方签字盖章之日起生效。</p>
                <p>2. 本协议一式两份，甲乙双方各执一份。</p>
            </div>
            
            <div style="margin-top: 30px; display: flex; justify-content: space-between;">
                <div>
                    <p><strong>甲方：</strong> 栀语科技(杭州)有限公司</p>
                    <p><strong>日期：</strong> ${contractDate}</p>
                </div>
                <div>
                    <p><strong>乙方：</strong> ${userData.name}</p>
                    <p><strong>日期：</strong> ${contractDate}</p>
                </div>
            </div>
        `;
    }

    downloadContract() {
        if (!this.currentContract) {
            alert('请先生成合同');
            return;
        }

        if (!this.signatureData) {
            alert('请先进行电子签名');
            return;
        }

        // 创建PDF下载功能（简化版，实际项目中应使用专业的PDF库）
        this.generatePDF();
    }

    generatePDF() {
        // 创建打印样式
        const printWindow = window.open('', '_blank');
        const contractHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>栀子树五年种植维护管理协议 - ${this.currentContract.id}</title>
                <style>
                    body { 
                        font-family: 'Microsoft YaHei', Arial, sans-serif; 
                        margin: 20px; 
                        line-height: 1.8; 
                        color: #333;
                    }
                    .contract-header { 
                        text-align: center; 
                        margin-bottom: 30px; 
                        border-bottom: 2px solid #333; 
                        padding-bottom: 20px; 
                    }
                    .contract-content { 
                        margin: 30px 0; 
                        font-size: 14px;
                    }
                    .signature-section { 
                        margin-top: 50px; 
                        border-top: 1px solid #ccc;
                        padding-top: 20px;
                    }
                    .signature-image { 
                        max-width: 300px; 
                        border: 1px solid #ccc; 
                        margin: 10px 0;
                    }
                    .contract-info { 
                        margin-bottom: 20px; 
                        font-size: 12px;
                        color: #666;
                    }
                    .highlight {
                        background: #f9f9f9;
                        padding: 15px;
                        border-left: 4px solid #007bff;
                        margin: 15px 0;
                    }
                    .signature-info {
                        background: #e8f5e8;
                        padding: 10px;
                        border-radius: 5px;
                        margin: 10px 0;
                    }
                    @media print { 
                        body { margin: 0; }
                        .signature-section { page-break-inside: avoid; }
                    }
                </style>
            </head>
            <body>
                <div class="contract-header">
                    <h1>栀子树五年种植维护管理协议</h1>
                    <div class="contract-info">
                        <p><strong>协议编号：</strong>${this.currentContract.id}</p>
                        <p><strong>生成日期：</strong>${this.currentContract.date}</p>
                    </div>
                </div>
                
                <div class="contract-content">
                    ${this.currentContract.content}
                </div>
                
                <div class="signature-section">
                    <h3>电子签章</h3>
                    <div class="signature-info">
                        <p><strong>签署人：</strong>${this.currentContract.user.name}</p>
                        <p><strong>签署时间：</strong>${document.getElementById('signature-time').textContent}</p>
                        <p><strong>联系方式：</strong>${this.currentContract.user.phone}</p>
                    </div>
                    <div style="text-align: center;">
                        <p><strong>乙方签名：</strong></p>
                        <img src="${this.signatureData}" alt="电子签名" class="signature-image">
                    </div>
                </div>
            </body>
            </html>
        `;

        printWindow.document.write(contractHTML);
        printWindow.document.close();
        
        // 等待内容加载完成后打印
        printWindow.onload = function() {
            setTimeout(() => {
                printWindow.print();
                // 延迟关闭窗口，确保打印对话框出现
                setTimeout(() => {
                    printWindow.close();
                }, 1000);
            }, 500);
        };
    }

    generateNewContract() {
        // 重置表单
        document.getElementById('user-form').reset();
        
        // 清除签名
        this.clearSignature();
        
        // 隐藏合同区域，显示表单区域
        document.getElementById('contract-section').style.display = 'none';
        document.getElementById('form-section').style.display = 'block';
        
        // 重置数据
        this.currentUser = null;
        this.currentContract = null;
        this.signatureData = null;
        
        // 滚动到顶部
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// 页面加载完成后初始化系统
document.addEventListener('DOMContentLoaded', function() {
    new ElectronicContractSystem();
});
