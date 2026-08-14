import os

# Create folder
output_dir = "mock_documents"
os.makedirs(output_dir, exist_ok=True)

universities = [
    "Indian Institute of Technology (IIT) Bombay",
    "National Institute of Technology (NIT) Trichy",
    "Birla Institute of Technology and Science (BITS) Pilani",
    "Anna University, Chennai",
    "Vellore Institute of Technology (VIT)"
]

programs = [
    "B.Tech in Computer Science",
    "B.Tech in Mechanical Engineering",
    "MBA in Finance",
    "MBBS",
    "M.Sc in Applied Mathematics"
]

# Generate 5 Admission Letters
for i in range(5):
    uni = universities[i]
    prog = programs[i]
    content = f"""
    OFFICIAL ADMISSION LETTER
    -------------------------
    University: {uni}
    Program: {prog}
    Date: August 15, 2026
    
    Dear Student,
    
    Congratulations! We are pleased to offer you admission to the {prog} program at {uni} for the academic year 2026-2030.
    
    Your academic record and achievements have been exceptional, and we believe you will be a valuable addition to our institution.
    
    Please proceed to pay your initial tuition deposits to confirm your seat.
    
    Sincerely,
    Office of Admissions
    {uni}
    """
    with open(os.path.join(output_dir, f"Admission_Letter_{i+1}_Ref_{uni.split()[0]}.txt"), "w", encoding="utf-8") as f:
        f.write(content.strip())

# Generate 5 Fee Structures
for i in range(5):
    uni = universities[i]
    prog = programs[i]
    tuition = (i + 1) * 150000
    hostel = 80000
    misc = 20000
    total = tuition + hostel + misc
    
    content = f"""
    OFFICIAL FEE STRUCTURE
    ----------------------
    University: {uni}
    Program: {prog}
    Term: Annual (2026-2027)
    
    Breakdown of Fees:
    1. Tuition Fee: ₹{tuition:,}
    2. Hostel & Mess: ₹{hostel:,}
    3. Library & Labs: ₹{misc:,}
    
    ----------------------
    TOTAL ANNUAL FEE: ₹{total:,}
    ----------------------
    
    Note: Fees are payable via Demand Draft, NEFT, or Education Loan disbursal directly to the university account.
    """
    with open(os.path.join(output_dir, f"Fee_Structure_{i+1}_{uni.split()[0]}.txt"), "w", encoding="utf-8") as f:
        f.write(content.strip())

print(f"Successfully generated 10 mock documents in '{os.path.abspath(output_dir)}'")
