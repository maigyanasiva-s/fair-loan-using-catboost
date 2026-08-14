import json
import sys

filename = 'Project.ipynb'
try:
    with open(filename, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Update kernelspec
    data['metadata']['kernelspec'] = {
        "display_name": "FairLoan-AI (.venv)",
        "language": "python",
        "name": "fairloan-ai"
    }
    
    # Update language info if needed (optional)
    if 'language_info' not in data['metadata']:
        data['metadata']['language_info'] = {
            "codemirror_mode": {
                "name": "ipython",
                "version": 3
            },
            "file_extension": ".py",
            "mimetype": "text/x-python",
            "name": "python",
            "nbconvert_exporter": "python",
            "pygments_lexer": "ipython3",
            "version": "3.12.4"
        }

    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=1)
    
    print("Successfully updated kernel metadata to 'fairloan-ai'")
except Exception as e:
    print(f"Error: {str(e)}")
    sys.exit(1)
