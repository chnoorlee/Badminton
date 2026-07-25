#!/bin/bash

# MD5 文件夹总哈希计算脚本
# 输入：文件夹路径
# 输出：整个文件夹内容的总MD5值

# 显示帮助信息
show_help() {
    echo "用法: $0 [文件夹路径]"
    echo ""
    echo "示例:"
    echo "  $0 .                 # 计算当前目录及其子目录中所有文件的总MD5"
    echo "  $0 /path/to/folder   # 计算指定目录及其子目录中所有文件的总MD5"
}

# 检查是否提供了文件夹路径
if [[ $# -ne 1 ]]; then
    echo "错误: 请提供一个文件夹路径"
    show_help
    exit 1
fi

folder="$1"

if [[ -d "$folder" ]]; then    
    # 递归遍历文件夹内的所有文件，计算每个文件的MD5，排序后计算总MD5
    total_md5=$(find "$folder" -type f -exec md5 -q {} \; | sort | md5 -q)
    
    if [[ $? -eq 0 ]]; then
        echo "$total_md5"
    else
        echo "error"
        exit 1
    fi
else
    echo "error"
    exit 1
fi