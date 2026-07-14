CREATE TABLE account_motifs (
    account_id  UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    motif_id    UUID NOT NULL REFERENCES motifs(id) ON DELETE CASCADE,
    PRIMARY KEY (account_id, motif_id)
);

CREATE INDEX idx_account_motifs_motif ON account_motifs(motif_id);
