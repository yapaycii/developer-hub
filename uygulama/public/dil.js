// Dil: Ayarlar'da seçilir, sunucuda durur; sunucu sayfaya <html lang> olarak yazar (Ofis'e de).
'use strict';
let DIL = document.documentElement.lang;
const dl = (tr, en) => DIL === 'en' ? en : tr, yerel = () => DIL === 'en' ? 'en-GB' : 'tr-TR';
// Sunucunun Türkçe hata sözlerinin İngilizcesi. Burada olmayan söz Türkçe görünür.
const HATA = {
  'Bir şey ters gitti. Yeniden dene.': 'Something went wrong. Try again.', 'Bulunamadı': 'Not found', 'Bozuk istek': 'Bad request', 'Çok uzun.': 'Too long.', 'Boş bırakma.': 'This cannot be empty.',
  'Bu klasör listede yok.': 'This folder is not on the list.', 'Bir ad yaz.': 'Type a name.', 'Bu zaten listede.': 'This is already on the list.', 'Bu iş değişmiş. Liste yenilendi.': 'This task has changed. The list was refreshed.',
  'Bir iş yaz.': 'Type a task.', 'Bu iş zaten sırada.': 'This task is already queued.', 'Geri alınamadı.': 'Could not undo.', 'Klasör bulunamadı.': 'Folder not found.', 'Video bulunamadı.': 'Video not found.',
  'Geri alınamadı, kayıt bu arada değişmiş.': 'Could not undo, the record has changed since.', 'Geri alınamadı, dosya bu arada değişmiş.': 'Could not undo, the file has changed since.',
  'Tarihi kontrol et.': 'Check the date.', 'Bu yayın değişmiş.': 'This post has changed.', 'En az bir yer kalsın.': 'Keep at least one place.', 'Bu zaten var.': 'This already exists.',
  'Dosya okunamadı. Başka bir program kullanıyor olabilir.': 'The file could not be read. Another program may be using it.', 'Dosyaya yazılamadı. Başka bir program kullanıyor olabilir.': 'The file could not be saved. Another program may be using it.',
  'Güncelleme bilgisi alınamadı. İnternet bağlantını kontrol et ya da bir saat sonra yeniden dene.': 'Could not check for updates. Check your internet connection or try again in an hour.', 'Güncelleme indirilemedi. Yeniden dene.': 'The update could not be downloaded. Try again.',
  'İnen güncelleme dosyası bozuk. Yeniden dene.': 'The downloaded update is damaged. Try again.', 'Başlatılamadı. Yeniden dene.': 'Could not start. Try again.', 'Bu kopya güncellenemez.': 'This copy cannot be updated.', 'Bu kopya kaldırılamaz.': 'This copy cannot be uninstalled.',
  'Bu dosya UTF-8 değil, bozulmasın diye yazılmadı.': 'This file is not UTF-8, so it was left untouched.', 'Bu yazı bu arada başka yerden değişmiş.': 'This text was changed elsewhere in the meantime.'
};
const hataDil = m => DIL !== 'en' ? m : HATA[m] || String(m).replace(/ burada kullanılamaz\.$/, ' cannot be used here.').replace(/^Alt satır/, 'A line break').replace(/^Satır başında ##/, '## at the start of a line').replace(/ okunamadı, yazımı bozuk\.$/, ' could not be read, its format is broken.').replace(/ okunamadı, adı yok\.$/, ' could not be read, it has no name.');
