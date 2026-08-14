with open(r'c:\Users\User\Desktop\Project\Project\install_log.txt', 'r', encoding='utf-16') as f:
    content = f.read()
    lines = content.splitlines()
    for line in lines[-100:]:
        print(line)
