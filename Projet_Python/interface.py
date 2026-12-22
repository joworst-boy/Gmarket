#%%
import tkinter as tk
from tkinter import messagebox
import sqlite3

# =========================
# CONNEXION DB
# =========================
conn = sqlite3.connect("base2.db")
cursor = conn.cursor()

# =========================
# FENETRE PRINCIPALE
# =========================
root = tk.Tk()
root.title("CUKNOTE - Application de gestion de notes")
root.geometry("600x500")

# =========================
# OUTILS
# =========================

def clear():
    for w in root.winfo_children():
        w.destroy()

# =========================
# LOGIN
# =========================

def login():
    user = entry_user.get()
    pwd = entry_pass.get()

    cursor.execute("SELECT role, niveau, filiere FROM utilisateurs WHERE username=? AND password=?", (user, pwd))
    data = cursor.fetchone()

    if not data:
        messagebox.showerror("Erreur", "Identifiants incorrects")
        return

    role, niveau, filiere = data

    if role == "etudiant":
        menu_etudiant(user, niveau, filiere)
    elif role == "professeur":
        menu_prof()
    elif role == "admin":
        menu_admin()

# =========================
# MENU PRINCIPAL
# =========================

def menu_principal():
    clear()

    tk.Label(root, text="CUKNOTE", font=("Arial", 20, "bold")).pack(pady=20)

    global entry_user, entry_pass

    tk.Label(root, text="Nom").pack()
    entry_user = tk.Entry(root)
    entry_user.pack()

    tk.Label(root, text="Mot de passe").pack()
    entry_pass = tk.Entry(root, show="*")
    entry_pass.pack()

    tk.Button(root, text="Connexion", command=login).pack(pady=15)

# =========================
# MENU ETUDIANT
# =========================

def menu_etudiant(user, niveau, filiere):
    clear()

    tk.Label(root, text=f"Bienvenue {user}", font=("Arial", 14)).pack(pady=10)

    cursor.execute("SELECT id, nom FROM ue WHERE niveau=? AND filiere=?", (niveau, filiere))
    ues = cursor.fetchall()

    for ue_id, nom in ues:
        tk.Button(root, text=nom, command=lambda u=ue_id: choisir_matiere(user, niveau, filiere, u)).pack(pady=5)

    tk.Button(root, text="Retour", command=menu_principal).pack(pady=20)

# =========================
# CHOIX MATIERE
# =========================

def choisir_matiere(user, niveau, filiere, ue_id):
    clear()

    cursor.execute("SELECT nom FROM matieres WHERE ue_id=?", (ue_id,))
    matieres = cursor.fetchall()

    for m in matieres:
        tk.Button(root, text=m[0], command=lambda mat=m[0]: voir_notes(user, niveau, filiere, mat)).pack(pady=5)

    tk.Button(root, text="Retour", command=lambda: menu_etudiant(user, niveau, filiere)).pack(pady=20)

# =========================
# VOIR NOTES + MOYENNE
# =========================

def voir_notes(user, niveau, filiere, matiere):
    clear()

    table = f"etudiants_{niveau}_{filiere}".replace(" ", "")
    notes_table = f"notes_{matiere}".replace(" ", "_")

    try:
        cursor.execute(f"SELECT id FROM {table} WHERE nom=?", (user,))
        etudiant_id = cursor.fetchone()[0]

        cursor.execute(f"SELECT note1, note2, note3 FROM {notes_table} WHERE etudiant_id=?", (etudiant_id,))
        notes = cursor.fetchone()

        if not notes:
            tk.Label(root, text="Aucune note").pack()
        else:
            valeurs = [n for n in notes if n is not None]
            moyenne = sum(valeurs) / len(valeurs)

            tk.Label(root, text=f"Notes: {valeurs}").pack(pady=10)
            tk.Label(root, text=f"Moyenne: {round(moyenne,2)}").pack()

    except:
        tk.Label(root, text="Erreur lors de l'affichage").pack()

    tk.Button(root, text="Retour", command=lambda: choisir_matiere(user, niveau, filiere, 1)).pack(pady=20)

# =========================
# MENU PROF
# =========================

def menu_prof():
    clear()

    tk.Label(root, text="PROFESSEUR", font=("Arial", 14)).pack(pady=20)

    tk.Button(root, text="Ajouter note", command=ajouter_note_gui).pack(pady=10)
    tk.Button(root, text="Retour", command=menu_principal).pack()

# =========================
# AJOUT NOTE
# =========================

def ajouter_note_gui():
    clear()

    tk.Label(root, text="Ajouter note").pack(pady=10)

    tk.Label(root, text="Nom étudiant").pack()
    e_nom = tk.Entry(root)
    e_nom.pack()

    tk.Label(root, text="Matière").pack()
    e_mat = tk.Entry(root)
    e_mat.pack()

    tk.Label(root, text="Note1").pack()
    e_n1 = tk.Entry(root)
    e_n1.pack()

    tk.Label(root, text="Note2 (optionnel)").pack()
    e_n2 = tk.Entry(root)
    e_n2.pack()

    tk.Label(root, text="Note3 (optionnel)").pack()
    e_n3 = tk.Entry(root)
    e_n3.pack()

    def save():
        nom = e_nom.get()
        mat = e_mat.get().lower()

        try:
            n1 = float(e_n1.get())
            n2 = float(e_n2.get()) if e_n2.get() else None
            n3 = float(e_n3.get()) if e_n3.get() else None

            cursor.execute("SELECT niveau, filiere FROM utilisateurs WHERE username=?", (nom,))
            niveau, filiere = cursor.fetchone()

            table = f"etudiants_{niveau}_{filiere}".replace(" ", "")
            notes_table = f"notes_{mat}".replace(" ", "_")

            cursor.execute(f"SELECT id FROM {table} WHERE nom=?", (nom,))
            etu_id = cursor.fetchone()[0]

            cursor.execute(f"INSERT INTO {notes_table}(etudiant_id, note1, note2, note3) VALUES (?, ?, ?, ?)", (etu_id, n1, n2, n3))
            conn.commit()

            messagebox.showinfo("Succès", "Notes ajoutées")

        except Exception as e:
            messagebox.showerror("Erreur", str(e))

    tk.Button(root, text="Valider", command=save).pack(pady=10)
    tk.Button(root, text="Retour", command=menu_prof).pack()

# =========================
# MENU ADMIN
# =========================

def menu_admin():
    clear()

    tk.Label(root, text="ADMIN", font=("Arial", 14)).pack(pady=20)

    tk.Button(root, text="Ajouter étudiant", command=ajouter_etudiant).pack(pady=10)
    tk.Button(root, text="Retour", command=menu_principal).pack()

# =========================
# AJOUT ETUDIANT
# =========================

def ajouter_etudiant():
    clear()

    tk.Label(root, text="Ajouter étudiant").pack()

    tk.Label(root, text="Nom").pack()
    e_nom = tk.Entry(root)
    e_nom.pack()

    tk.Label(root, text="Prénom").pack()
    e_prenom = tk.Entry(root)
    e_prenom.pack()

    tk.Label(root, text="Niveau").pack()
    e_niv = tk.Entry(root)
    e_niv.pack()

    tk.Label(root, text="Filière").pack()
    e_fil = tk.Entry(root)
    e_fil.pack()

    def save():
        nom = e_nom.get()
        prenom = e_prenom.get()
        niveau = e_niv.get().upper()
        filiere = e_fil.get().upper()

        table = f"etudiants_{niveau}_{filiere}".replace(" ", "")

        cursor.execute(f"CREATE TABLE IF NOT EXISTS {table}(id INTEGER PRIMARY KEY, nom TEXT, prenom TEXT)")
        cursor.execute(f"INSERT INTO {table}(nom, prenom) VALUES (?, ?)", (nom, prenom))

        cursor.execute("INSERT INTO utilisateurs(username, password, role, niveau, filiere) VALUES (?, '1234', 'etudiant', ?, ?)", (nom, niveau, filiere))

        conn.commit()

        messagebox.showinfo("Succès", "Etudiant ajouté")

    tk.Button(root, text="Valider", command=save).pack(pady=10)
    tk.Button(root, text="Retour", command=menu_admin).pack()

# =========================
# START
# =========================
menu_principal()
root.mainloop()

#%%

#%%

#%%

#%%
