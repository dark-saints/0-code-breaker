const { isJidGroup } = require('@whiskeysockets/baileys');
const { getAntilink, incrementWarningCount, resetWarningCount, isSudo } = require('../lib/index');
const isAdmin = require('../lib/isAdmin');
const config = require('../config');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { channelInfo, terminalHeader } = require('./ui');

const WARN_COUNT = config.WARN_COUNT || 3;
const REMOVAL_STICKER_PATH = path.join(__dirname, '../assets/antilink_removed.svg');
let removalStickerPromise;

/**
 * Checks if a string contains a URL.
 *
 * @param {string} str - The string to check.
 * @returns {boolean} - True if the string contains a URL, otherwise false.
 */
function containsURL(str) {
	const urlRegex = /(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/[^\s]*)?/i;
	return urlRegex.test(str);
}

function removalSucceeded(result, user) {
	const updates = Array.isArray(result) ? result : [result];
	const update = updates.find(entry => entry?.jid === user || entry?.id === user)
		|| (updates.length === 1 ? updates[0] : null);
	if (!update) return false;
	return update.status == null || String(update.status) === '200';
}

async function deleteMessage(sock, jid, message) {
	try {
		await sock.sendMessage(jid, { delete: message.key });
		return true;
	} catch (error) {
		console.error('[antilink] Failed to delete link message:', error);
		return false;
	}
}

async function sendModerationNotice(sock, jid, user, text) {
	try {
		await sock.sendMessage(jid, {
			text: `${terminalHeader('LINK GUARD · MODERATION', ['🟢 SYSTEM ONLINE'])}\n\n@${user.split('@')[0]} ${text}`,
			mentions: [user],
			...channelInfo
		});
	} catch (error) {
		console.error('[antilink] Failed to send moderation notice:', error);
	}
}

async function sendRemovalSticker(sock, jid) {
	try {
		if (!removalStickerPromise) {
			removalStickerPromise = sharp(fs.readFileSync(REMOVAL_STICKER_PATH))
				.resize(512, 512, { fit: 'contain' })
				.webp({ quality: 80 })
				.toBuffer()
				.catch(error => {
					removalStickerPromise = null;
					throw error;
				});
		}
		const sticker = await removalStickerPromise;
		await sock.sendMessage(jid, { sticker, ...channelInfo });
	} catch (error) {
		console.error('[antilink] Failed to send removal sticker:', error);
	}
}

async function removeLinkSender(sock, jid, sender, message, reason) {
	const result = await sock.groupParticipantsUpdate(jid, [sender], 'remove');
	if (!removalSucceeded(result, sender)) {
		console.warn(`[antilink] Removal was not confirmed for ${sender} in ${jid}.`);
		return false;
	}

	await deleteMessage(sock, jid, message);
	await sendModerationNotice(sock, jid, sender, `was removed for ${reason}.`);
	await sendRemovalSticker(sock, jid);
	return true;
}

/**
 * Handles the Antilink functionality for group chats.
 *
 * @param {object} msg - The message object to process.
 * @param {object} sock - The socket object to use for sending messages.
 */
async function Antilink(msg, sock) {
	const jid = msg.key.remoteJid;
	if (!isJidGroup(jid) || msg.key.fromMe) return;

	const SenderMessage = msg.message?.conversation || 
						 msg.message?.extendedTextMessage?.text ||
						 msg.message?.imageMessage?.caption ||
						 msg.message?.videoMessage?.caption ||
						 msg.message?.documentMessage?.caption || '';
	if (!SenderMessage || typeof SenderMessage !== 'string') return;

	const sender = msg.key.participant;
	if (!sender) return;

	if (!containsURL(SenderMessage.trim())) return;

	const antilinkConfig = await getAntilink(jid, 'on');
	if (!antilinkConfig?.enabled) return;

	const { isSenderAdmin, isBotAdmin } = await isAdmin(sock, jid, sender);
	if (isSenderAdmin || await isSudo(sender)) return;
	// Fail closed: don't delete, warn, or kick unless admin status is confirmed.
	if (!isBotAdmin) return;

	const action = ['delete', 'kick', 'warn'].includes(antilinkConfig.action)
		? antilinkConfig.action
		: 'delete';

	try {
		switch (action) {
			case 'delete':
				if (await deleteMessage(sock, jid, msg)) {
					await sendModerationNotice(sock, jid, sender, 'posted a link, which was removed.');
				}
				break;

			case 'kick':
				await removeLinkSender(sock, jid, sender, msg, 'posting a link');
				break;

			case 'warn':
				const warningCount = await incrementWarningCount(jid, sender);
				if (warningCount >= WARN_COUNT) {
					const removed = await removeLinkSender(sock, jid, sender, msg, `reaching ${WARN_COUNT} link warnings`);
					if (!removed) return;
					await resetWarningCount(jid, sender);
				} else {
					if (await deleteMessage(sock, jid, msg)) {
						await sendModerationNotice(sock, jid, sender, `posted a link · warning ${warningCount}/${WARN_COUNT}.`);
					}
				}
				break;
		}
	} catch (error) {
		console.error('[antilink] Moderation failed:', error);
	}
}

module.exports = { Antilink };