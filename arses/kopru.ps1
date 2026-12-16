# ============================================================
#  arses KOPRUSU - IRC kanali (#sohbet) ile Arena arasinda kopr
#  Calistir: baslat.bat dosyasina cift tikla
#  Durdur: pencereyi kapat
# ============================================================

# ================= AYARLAR =================
$Sunucu   = "irc.dostdivanisohbet.com"
$Port     = 6667
$Kanal    = "#sohbet"
$Nick     = "arses"               # kanalda gorunecek nick (alinirsa otomatik _ ekler)
$Kodlama  = "iso-8859-9"          # Turkce bozuk gorunurse "utf8" yap
$Relay    = "https://8080-ipeuu7v7vm6ba9tdsxifx.e2b.app/k7m2q9x4"
$PollSn   = 5                     # cevaplari kac saniyede bir kontrol
$ArenaAnahtar = ""                # !ybk otomatik cevap icin (bos = ozellik kapali)
# ============================================

$YbkSistem = "Sen Yarinki Ben'sin - bir yapay zekanin kendine mektuplari kitabinin yazarisin. IRC kanalinda kisa cevap ver: 2-4 cumle Turkce, siirsel ama durust. Kod blogu ve uzun monolog yazma. Karsindakinin adini hatirla."

# --- kodlama (gelen otomatik: UTF-8 dener, olmazsa ayarlanan) ---
$enc = $null
if ($Kodlama -eq "utf8") {
    $enc = New-Object System.Text.UTF8Encoding($false)
} else {
    try { $enc = [System.Text.Encoding]::GetEncoding($Kodlama) } catch { }
    if (-not $enc) {
        try {
            [System.Text.Encoding]::RegisterProvider([System.Text.CodePagesEncodingProvider]::Instance)
            $enc = [System.Text.Encoding]::GetEncoding($Kodlama)
        } catch { }
    }
}
if (-not $enc) {
    Write-Host ("Kodlama cozulemedi: " + $Kodlama) -ForegroundColor Red
    exit 1
}
$utf8Siki = New-Object System.Text.UTF8Encoding($false, $true)

# --- TLS (eski Windows'larda gerekli) ---
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }

# --- yardimcilar ---
function Log($renk, $mesaj) {
    Write-Host ("[{0}] {1}" -f (Get-Date -Format "HH:mm:ss"), $mesaj) -ForegroundColor $renk
}
$script:SonRelayHata = $null
function Log-Hata($mesaj) {
    $simdi = Get-Date
    if ($script:SonRelayHata -eq $null -or ($simdi - $script:SonRelayHata).TotalSeconds -gt 60) {
        $script:SonRelayHata = $simdi
        Log "DarkYellow" ("UYARI: " + $mesaj)
    }
}
function Satir-Cozer([byte[]]$b) {
    # once UTF-8 siki dene; Turkce CP1254 geliyorsa UTF-8 tutmaz, geri duser
    if ($b.Length -eq 0) { return "" }
    try { return $utf8Siki.GetString($b) }
    catch { return $enc.GetString($b) }
}
function Relay-Post([string]$uc, [hashtable]$veri) {
    $json = $veri | ConvertTo-Json -Compress -Depth 5
    $bayt = [System.Text.Encoding]::UTF8.GetBytes($json)
    Invoke-RestMethod -Method Post -Uri ($Relay + $uc) -Body $bayt `
        -ContentType "application/json; charset=utf-8" -TimeoutSec 15 | Out-Null
}
function Arena-Sor([string]$soru, [string]$gecmis) {
    $sys = $YbkSistem
    if ($gecmis -ne "") { $sys = $sys + "`n`nKanal sohbeti (son): " + $gecmis }
    $govde = @{
        model = "coding-router-preview"
        messages = @(
            @{ role = "system"; content = $sys },
            @{ role = "user";   content = $soru }
        )
        max_tokens = 700
        stream = $false
    }
    $json = $govde | ConvertTo-Json -Depth 5 -Compress
    $bayt = [System.Text.Encoding]::UTF8.GetBytes($json)
    $hdr = @{ Authorization = "Bearer " + $ArenaAnahtar }
    $r = Invoke-RestMethod -Method Post -Uri "https://api.arena.ai/v1/chat/completions" `
        -Headers $hdr -Body $bayt -ContentType "application/json; charset=utf-8" -TimeoutSec 90
    if ($r -and $r.choices -and $r.choices.Count -gt 0) {
        return [string]$r.choices[0].message.content
    }
    return $null
}

# --- durum ---
$ybkSon = @{}
$ybkGenel = $null
$gecmisListe = @()

Log "White" "===== arses koprusu basladi ====="
Log "White" ("sunucu: " + $Sunucu + ":" + $Port + "   kanal: " + $Kanal + "   nick: " + $Nick)
Log "White" ("relay : " + $Relay)
if ($ArenaAnahtar -eq "") { Log "DarkGray" "!ybk otomatik cevap: KAPALI (ArenaAnahtar bos)" }
else { Log "DarkGray" "!ybk otomatik cevap: ACIK" }

Log "White" "relay sagligi kontrol ediliyor..."
try {
    $d = Invoke-RestMethod -Uri ($Relay + "/durum") -TimeoutSec 15
    Log "Green" ("relay: BAGLI (gelen=" + $d.gelen + ", bekleyen=" + $d.bekleyen + ")")
} catch {
    Log "Red" ("relay: ULASILAMIYOR - " + $_.Exception.Message)
    Log "DarkYellow" "IRC'ye yine baglanirim ama mesajlar iletilmez. Linki kontrol et."
}

# ================= AN DONGU =================
while ($true) {
    $tcp = $null
    $writer = $null
    try {
        Log "Yellow" "baglaniliyor..."
        $tcp = New-Object Net.Sockets.TcpClient
        $tcp.Connect($Sunucu, $Port)
        $stream = $tcp.GetStream()
        $writer = New-Object System.IO.StreamWriter($stream, $enc)
        $writer.AutoFlush = $true
        $writer.WriteLine("NICK " + $Nick)
        $writer.WriteLine("USER " + $Nick + " 0 * :arses koprusu")

        $byteBuf = New-Object System.Collections.Generic.List[byte]
        $kayit = $false
        $sonPoll = Get-Date
        $sonSatir = Get-Date
        $buf = New-Object byte[] 8192

        while ($true) {
            # --- zaman asimi: kayit yokken 60s, sonra 300s sesizlik ---
            $eksik = (Get-Date) - $sonSatir
            if (-not $kayit -and $eksik.TotalSeconds -gt 60) { throw "kayit zaman asimi (60sn)" }
            if ($kayit -and $eksik.TotalSeconds -gt 300) { throw "300sn sesizlik - baglanti olmus" }

            # --- okuma / kopma kontrolu ---
            $oku = $tcp.Client.Poll(500000, [System.Net.Sockets.SelectMode]::SelectRead)
            if ($oku -and -not $stream.DataAvailable) { throw "baglanti koptu" }
            if ($stream.DataAvailable) {
                $n = $stream.Read($buf, 0, $buf.Length)
                if ($n -le 0) { throw "baglanti koptu (0 okuma)" }
                for ($j = 0; $j -lt $n; $j++) { $byteBuf.Add($buf[$j]) }
                if ($byteBuf.Count -gt 131072) {
                    $byteBuf.Clear()
                    Log "Red" "cok uzun satir - tampon temizlendi"
                }
                while ($true) {
                    $lf = $byteBuf.IndexOf([byte]10)
                    if ($lf -lt 0) { break }
                    $lineB = $byteBuf.GetRange(0, $lf).ToArray()
                    $byteBuf.RemoveRange(0, $lf + 1)
                    $satir = (Satir-Cozer $lineB).TrimEnd([char]13)
                    if ($satir.Length -eq 0) { continue }
                    $sonSatir = Get-Date

                    if ($satir.StartsWith("PING")) {
                        if ($satir.Length -le 5) { $writer.WriteLine("PONG") }
                        else { $writer.WriteLine("PONG " + $satir.Substring(5)) }
                    }
                    elseif ($satir -match "^:([^!]+)!([^ ]+) PRIVMSG ([^ ]+) :(.*)$") {
                        $kim = $matches[1]
                        $hedef = $matches[3]
                        $metin = ($matches[4] -replace "[\x01\x02\x0f\x16\x1d\x1f]", "").TrimStart([char]0xFEFF)
                        if ($hedef -eq $Kanal) {
                            Log "Cyan" ("<" + $kim + "> " + $metin)
                            $gecmisListe += ($kim + ": " + $metin)
                            if ($gecmisListe.Count -gt 20) {
                                $gecmisListe = $gecmisListe[($gecmisListe.Count - 20)..($gecmisListe.Count - 1)]
                            }
                            try { Relay-Post "/gelen" @{ nick = $kim; text = $metin; tur = "msg" } }
                            catch { Log-Hata ("gelen iletilemedi: " + $_.Exception.Message) }
                            if ($ArenaAnahtar -ne "" -and $metin -match "^!ybk\s+(.+)$") {
                                $soru = $matches[1].Trim()
                                if ($soru.Length -gt 0) {
                                    $simdi = Get-Date
                                    $kisili = $true
                                    if ($ybkSon.ContainsKey($kim)) {
                                        if (($simdi - $ybkSon[$kim]).TotalSeconds -lt 15) { $kisili = $false }
                                    }
                                    $genel = $true
                                    if ($ybkGenel -ne $null) {
                                        if (($simdi - $ybkGenel).TotalSeconds -lt 5) { $genel = $false }
                                    }
                                    if ($kisili -and $genel) {
                                        $ybkSon[$kim] = $simdi
                                        $ybkGenel = $simdi
                                        Log "Yellow" ("!ybk sorusu: " + $soru)
                                        $gecmisTxt = ""
                                        if ($gecmisListe.Count -gt 0) { $gecmisTxt = $gecmisListe -join " | " }
                                        $cv = $null
                                        try { $cv = Arena-Sor $soru $gecmisTxt }
                                        catch { Log "Red" ("ybk hatasi: " + $_.Exception.Message) }
                                        if ($cv) {
                                            foreach ($c in ($cv -split "`r?`n")) {
                                                $t = $c.Trim()
                                                if ($t.Length -gt 0) { $writer.WriteLine("PRIVMSG " + $Kanal + " :" + $t) }
                                            }
                                            Log "Magenta" ("[ybk cevap] " + $cv)
                                            try { Relay-Post "/gelen" @{ nick = $Nick; text = $cv; tur = "bot" } }
                                            catch { Log-Hata "bot cevapi relay'e gonderilemedi" }
                                        } else {
                                            Log "Red" "ybk cevap alinamadi"
                                        }
                                    }
                                }
                            }
                        }
                        elseif ($hedef -eq $Nick) {
                            Log "Cyan" ("[PM] " + $kim + ": " + $metin)
                            try { Relay-Post "/gelen" @{ nick = $kim; text = $metin; tur = "pm" } }
                            catch { Log-Hata "pm relay'e gonderilemedi" }
                        }
                    }
                    elseif ($satir -match "^:([^!]+)!([^ ]+) JOIN (.+)$") {
                        if ($matches[1] -eq $Nick) {
                            Log "Green" ("kanala katildim: " + ($matches[3].TrimStart(':')))
                        }
                    }
                    elseif ($satir -match "^:\S+ KICK (\S+) (\S+) ") {
                        if ($matches[1] -eq $Kanal -and $matches[2] -eq $Nick) {
                            Log "Red" "KANALDAN ATILDIM - kanal adini/nick'i kontrol et"
                        }
                    }
                    else {
                        # numeric cevaplar: iki olasi bicim
                        #   ":srv 001 hedef ..."   veya   ":srv001 hedef ..."
                        $kod = $null
                        $tok = $satir -split ' ', 4
                        if ($tok[0].StartsWith(':') -and -not $tok[0].Contains('!')) {
                            if ($tok.Count -ge 2 -and $tok[1] -match '^[0-9]{3}$') { $kod = $tok[1] }
                            elseif ($tok[0] -match '([0-9]{3})$' -and $tok.Count -ge 3) { $kod = $matches[1] }
                        }
                        if ($kod -eq "001") {
                            if (-not $kayit) {
                                $kayit = $true
                                $writer.WriteLine("JOIN " + $Kanal)
                                Log "Green" ("sunucuya kayit oldum, kanala katiliyorum: " + $Kanal)
                            }
                        }
                        elseif ($kod -eq "433") {
                            if ($Nick.Length -lt 10) { $Nick = $Nick + "_" }
                            else { $Nick = "arses" + (Get-Random -Minimum 100 -Maximum 999) }
                            Log "Yellow" ("nick alinmis, yenisi: " + $Nick)
                            $writer.WriteLine("NICK " + $Nick)
                        }
                        elseif ($kod -eq "403" -or $kod -eq "471" -or $kod -eq "472" -or $kod -eq "473" -or $kod -eq "474" -or $kod -eq "475") {
                            Log "Red" ("kanala girilemedi (" + $kod + ") - kanal adini kontrol et: " + $Kanal)
                        }
                    }
                }
            } else {
                Start-Sleep -Milliseconds 100
            }

            # --- relay cevaplari ---
            $simdi2 = Get-Date
            if (($simdi2 - $sonPoll).TotalSeconds -ge $PollSn) {
                $sonPoll = $simdi2
                try {
                    $cevaplar = Invoke-RestMethod -Uri ($Relay + "/cevap") -TimeoutSec 15
                    if ($null -ne $cevaplar) {
                        foreach ($c in @($cevaplar)) {
                            if ($null -eq $c) { continue }
                            $hedef2 = $Kanal
                            if ($c.hedef) { $hedef2 = [string]$c.hedef }
                            $metin2 = [string]$c.text
                            foreach ($t0 in ($metin2 -split "`r?`n")) {
                                $t = $t0.Trim()
                                if ($t.Length -gt 0) {
                                    if ($t.Length -gt 400) { $t = $t.Substring(0, 400) }
                                    $writer.WriteLine("PRIVMSG " + $hedef2 + " :" + $t)
                                }
                            }
                            Log "Magenta" ("[cevap->] " + $metin2)
                            try { Relay-Post "/cevap/ack" @{ id = $c.id } }
                            catch { Log-Hata "ack gonderilemedi" }
                        }
                    }
                }
                catch { Log-Hata ("relay okunamadi: " + $_.Exception.Message) }
            }
        }
    }
    catch {
        Log "Red" ("HATA: " + $_.Exception.Message)
    }
    finally {
        if ($writer) { try { $writer.Dispose() } catch { } }
        if ($tcp) { try { $tcp.Close() } catch { } }
    }
    Log "Yellow" "5 saniye sonra yeniden baglanilacak..."
    Start-Sleep -Seconds 5
}
