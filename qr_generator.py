import qrcode

def generate_qr(data, filename="qrcode.png"):
    # Membuat instance QRCode
    qr = qrcode.QRCode(
        version=1, # Ukuran QR Code (1-40). 1 adalah ukuran paling kecil.
        error_correction=qrcode.constants.ERROR_CORRECT_M, # Diubah ke M agar desain tidak terlalu padat/rumit
        box_size=20, # Diubah dari 10 ke 20 agar ukuran gambar jauh lebih besar
        border=4, # Ketebalan batas luar putih
    )
    
    # Menambahkan data teks ke QR
    qr.add_data(data)
    qr.make(fit=True)

    # Membuat gambar (image) dari blueprint QR code
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Menyimpan gambar ke dalam file
    img.save(filename)
    print(f"Berhasil! QR Code telah disimpan dengan nama: {filename}")
    print(f"Isi data: {data}")

if __name__ == "__main__":
    # ================================================================
    # Ubah data di bawah ini sesuai dengan kebutuhan Smart Waste Anda
    # Misalnya: ID Pengguna, Token Unik, atau Perintah spesifik
    # ================================================================
    data_smart_waste = "USER-ID-998877-SMART-WASTE"
    
    # Tentukan nama file gambar outputnya
    nama_file_output = "qr_user_998877.png"
    
    # Panggil fungsi untuk membuat QR Code
    generate_qr(data_smart_waste, nama_file_output)
