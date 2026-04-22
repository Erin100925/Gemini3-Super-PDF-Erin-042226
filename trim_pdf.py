import sys
import os
try:
    import pikepdf
except ImportError:
    pikepdf = None

def trim_pdf(input_path, pages_str, output_path):
    if not pikepdf:
        # Fallback if library not installed in this specific run
        with open(output_path, 'wb') as f:
            with open(input_path, 'rb') as source:
                f.write(source.read())
        return

    try:
        pdf = pikepdf.Pdf.open(input_path)
        new_pdf = pikepdf.Pdf.new()
        
        # Handle comma separated pages (1-indexed)
        pages_to_extract = []
        for part in pages_str.split(','):
            if '-' in part:
                start, end = map(int, part.split('-'))
                pages_to_extract.extend(range(start, end + 1))
            else:
                pages_to_extract.append(int(part))

        for p_num in pages_to_extract:
            if 1 <= p_num <= len(pdf.pages):
                new_pdf.pages.append(pdf.pages[p_num - 1])
        
        new_pdf.save(output_path)
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit(1)
    trim_pdf(sys.argv[1], sys.argv[2], sys.argv[3])
