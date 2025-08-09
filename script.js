// Dữ liệu tree với đầy đủ yêu cầu
const treeData = [
    {
        type: 'folder',
        name: 'src',
        expanded: true,
        children: [
            {
                type: 'folder',
                name: 'components',
                children: [
                    { type: 'file', name: 'Header.js' },
                    { type: 'file', name: 'Footer.js' },
                    { type: 'file', name: 'Navbar.js' }
                ]
            },
            {
                type: 'folder',
                name: 'utils',
                children: [
                    { type: 'file', name: 'helpers.js' },
                    { type: 'file', name: 'constants.js' }
                ]
            },
            { type: 'file', name: 'index.js' },
            { type: 'file', name: 'App.js' }
        ]
    },
    {
        type: 'folder',
        name: 'public',
        children: [
            { type: 'file', name: 'index.html' },
            { type: 'file', name: 'favicon.ico' },
            { type: 'file', name: 'manifest.json' }
        ]
    },
    {
        type: 'folder',
        name: 'assets',
        children: [
            {
                type: 'folder',
                name: 'images',
                children: [
                    { type: 'file', name: 'logo.png' },
                    { type: 'file', name: 'banner.jpg' }
                ]
            },
            {
                type: 'folder',
                name: 'styles',
                children: [
                    { type: 'file', name: 'main.css' },
                    { type: 'file', name: 'responsive.css' }
                ]
            },
            { type: 'file', name: 'fonts.woff2' }
        ]
    },
    {
        type: 'folder',
        name: 'tests',
        children: [
            { type: 'file', name: 'app.test.js' },
            { type: 'file', name: 'utils.test.js' },
            { type: 'file', name: 'setupTests.js' }
        ]
    },
    {
        type: 'folder',
        name: 'docs',
        children: [
            {
                type: 'folder',
                name: 'api',
                children: [
                    { type: 'file', name: 'endpoints.md' },
                    { type: 'file', name: 'authentication.md' }
                ]
            },
            { type: 'file', name: 'getting-started.md' },
            { type: 'file', name: 'contributing.md' }
        ]
    },
    {
        type: 'folder',
        name: 'config',
        children: [
            { type: 'file', name: 'webpack.config.js' },
            { type: 'file', name: 'babel.config.js' }
        ]
    },
    {
        type: 'folder',
        name: 'scripts',
        children: [
            { type: 'file', name: 'build.js' },
            { type: 'file', name: 'deploy.js' },
            { type: 'file', name: 'test.js' }
        ]
    },
    {
        type: 'folder',
        name: 'database',
        children: [
            {
                type: 'folder',
                name: 'migrations',
                children: [
                    { type: 'file', name: '001_create_users.sql' },
                    { type: 'file', name: '002_create_posts.sql' }
                ]
            },
            { type: 'file', name: 'schema.sql' },
            { type: 'file', name: 'seeds.sql' }
        ]
    },
    {
        type: 'folder',
        name: 'lib',
        children: [
            { type: 'file', name: 'auth.js' },
            { type: 'file', name: 'database.js' }
        ]
    },
    {
        type: 'folder',
        name: 'empty-folder',
        children: []
    },
    // Root files
    { type: 'file', name: 'README.md' },
    { type: 'file', name: 'package.json' },
    { type: 'file', name: '.gitignore' },
];

// State management
let selectedItem = null;
let contextMenuItem = null;
let editingItem = null;

// Utility functions
const generateId = () => Math.random().toString(36).slice(2, 11);

// Đệ quy để render tree
const renderTree = (items, level = 0, parentContainer = null) => {
    const container = parentContainer || document.getElementById('treeRoot');
    
    items.forEach(item => {
        if (!item.id) item.id = generateId();
        
        // Tạo item element
        const itemElement = document.createElement('div');
        itemElement.className = 'tree-item';
        itemElement.dataset.id = item.id;
        itemElement.dataset.type = item.type;
        
        // Indent theo level
        for (let i = 0; i < level; i++) {
            const indent = document.createElement('div');
            indent.className = 'indent';
            itemElement.appendChild(indent);
        }
        
        // Toggle icon cho folder
        if (item.type === 'folder') {
            const toggleIcon = document.createElement('div');
            toggleIcon.className = `toggle-icon ${item.expanded ? 'expanded' : ''}`;
            toggleIcon.innerHTML = '▶';
            itemElement.appendChild(toggleIcon);
        } else {
            const spacer = document.createElement('div');
            spacer.style.width = '16px';
            itemElement.appendChild(spacer);
        }
        
        // Icon
        const icon = document.createElement('div');
        icon.className = `item-icon ${item.type === 'folder' ? 'folder-icon' : 'file-icon'}`;
        icon.innerHTML = item.type === 'folder' ? '📁' : '📄';
        itemElement.appendChild(icon);
        
        // Name
        const nameElement = document.createElement('div');
        nameElement.className = 'item-name';
        nameElement.textContent = item.name;
        itemElement.appendChild(nameElement);
        
        // Event listeners
        itemElement.addEventListener('click', (e) => handleItemClick(e, item));
        itemElement.addEventListener('contextmenu', (e) => handleContextMenu(e, item));
        
        container.appendChild(itemElement);
        
        // Render children nếu là folder
        if (item.type === 'folder') {
            const childrenContainer = document.createElement('div');
            childrenContainer.className = `children ${item.expanded ? 'expanded' : ''}`;
            childrenContainer.dataset.parentId = item.id;
            
            if (item.children && item.children.length > 0) {
                renderTree(item.children, level + 1, childrenContainer);
            } else {
                const emptyMessage = document.createElement('div');
                emptyMessage.className = 'empty-folder';
                emptyMessage.textContent = 'Empty folder';
                childrenContainer.appendChild(emptyMessage);
            }
            
            container.appendChild(childrenContainer);
        }
    });
};

// Handle item click
const handleItemClick = (e, item) => {
    e.stopPropagation();
    
    // Clear previous selection
    if (selectedItem) {
        const prevSelected = document.querySelector(`[data-id="${selectedItem.id}"]`);
        if (prevSelected) prevSelected.classList.remove('selected');
    }
    
    // Set new selection
    selectedItem = item;
    e.currentTarget.classList.add('selected');
    
    // Toggle folder nếu là folder
    if (item.type === 'folder') {
        toggleFolder(item);
    }
};

// Toggle folder
const toggleFolder = (item) => {
    item.expanded = !item.expanded;
    
    const itemElement = document.querySelector(`[data-id="${item.id}"]`);
    const toggleIcon = itemElement.querySelector('.toggle-icon');
    const childrenContainer = document.querySelector(`[data-parent-id="${item.id}"]`);
    
    if (toggleIcon) {
        toggleIcon.classList.toggle('expanded', item.expanded);
    }
    
    if (childrenContainer) {
        childrenContainer.classList.toggle('expanded', item.expanded);
    }
};

// Handle context menu
const handleContextMenu = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    
    contextMenuItem = item;
    const contextMenu = document.getElementById('contextMenu');
    
    contextMenu.style.display = 'block';
    contextMenu.style.left = `${e.pageX}px`;
    contextMenu.style.top = `${e.pageY}px`;
};

// Handle context menu actions
const handleContextAction = (action) => {
    const contextMenu = document.getElementById('contextMenu');
    contextMenu.style.display = 'none';
    
    if (!contextMenuItem) return;
    
    switch (action) {
        case 'rename':
            startRename(contextMenuItem);
            break;
        case 'delete':
            deleteItem(contextMenuItem);
            break;
    }
    
    contextMenuItem = null;
};

// Start rename
const startRename = (item) => {
    const itemElement = document.querySelector(`[data-id="${item.id}"]`);
    const nameElement = itemElement.querySelector('.item-name');
    
    editingItem = item;
    itemElement.classList.add('editing');
    
    const input = document.createElement('input');
    input.className = 'item-input';
    input.value = item.name;
    input.addEventListener('blur', () => finishRename(item, input.value));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            finishRename(item, input.value);
        } else if (e.key === 'Escape') {
            cancelRename(item);
        }
    });
    
    nameElement.replaceWith(input);
    input.focus();
    input.select();
};

// Finish rename
const finishRename = (item, newName) => {
    if (newName.trim() && newName !== item.name) {
        item.name = newName.trim();
    }
    
    const itemElement = document.querySelector(`[data-id="${item.id}"]`);
    const input = itemElement.querySelector('.item-input');
    
    const nameElement = document.createElement('div');
    nameElement.className = 'item-name';
    nameElement.textContent = item.name;
    
    input.replaceWith(nameElement);
    itemElement.classList.remove('editing');
    editingItem = null;
};

// Cancel rename
const cancelRename = (item) => {
    const itemElement = document.querySelector(`[data-id="${item.id}"]`);
    const input = itemElement.querySelector('.item-input');
    
    const nameElement = document.createElement('div');
    nameElement.className = 'item-name';
    nameElement.textContent = item.name;
    
    input.replaceWith(nameElement);
    itemElement.classList.remove('editing');
    editingItem = null;
};

// Delete item
const deleteItem = (item) => {
    // Find and remove from tree data
    const removeFromTree = (items, targetId) => {
        for (let i = 0; i < items.length; i++) {
            if (items[i].id === targetId) {
                items.splice(i, 1);
                return true;
            }
            if (items[i].children && removeFromTree(items[i].children, targetId)) {
                return true;
            }
        }
        return false;
    };
    
    if (removeFromTree(treeData, item.id)) {
        // Re-render tree
        document.getElementById('treeRoot').innerHTML = '';
        renderTree(treeData);
        
        // Clear selection if deleted item was selected
        if (selectedItem && selectedItem.id === item.id) {
            selectedItem = null;
        }
    }
};

// Hide context menu when clicking outside
document.addEventListener('click', () => {
    const contextMenu = document.getElementById('contextMenu');
    contextMenu.style.display = 'none';
});

// Initial render
document.addEventListener('DOMContentLoaded', () => {
    renderTree(treeData);
});