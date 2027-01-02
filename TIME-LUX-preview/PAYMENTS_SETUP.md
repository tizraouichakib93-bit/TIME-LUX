# Préparation des paiements (non activés)

## PayPal
1. Vérifier l'éligibilité d'un compte PayPal Business algérien à la réception et au retrait des fonds directement auprès de PayPal.
2. Créer une application dans le tableau de bord développeur PayPal.
3. Développer les routes serveur `create-order` et `capture-order` avec le SDK officiel.
4. Charger le SDK JavaScript PayPal avec un `client-id` public ; conserver le secret côté serveur dans une variable d'environnement.
5. Tester en sandbox puis effectuer les vérifications de conformité avant le passage en production.

## Visa / Mastercard
Visa est un réseau de cartes, pas une passerelle de paiement autonome. Il faut un acquéreur/prestataire de paiement qui accepte le pays d'établissement, la devise EUR et le compte bancaire de règlement du vendeur. Vérifier les frais, remboursements, litiges, 3-D Secure et délais de versement. Utiliser exclusivement une page de paiement hébergée ou des champs tokenisés du prestataire.

## Sécurité et état
Ne collectez jamais le numéro de carte, le CVV ou le mot de passe PayPal dans ce site. Les clés privées ne doivent jamais être intégrées au code client. Le formulaire actuel est une demande locale de démonstration et n'encaisse rien.