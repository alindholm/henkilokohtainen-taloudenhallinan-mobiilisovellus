import { StyleSheet } from "react-native";

export const stylesModal = StyleSheet.create({
    // Modal //
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    modalCard: {
        width: '85%',
        backgroundColor: 'white',
        borderRadius: 25,
        padding: 25,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },

    title: {
        fontSize: 25,
        fontWeight: '700',
    },

    closeButton: {
        fontSize: 28,
    },

    label: {
        fontSize: 18,
        marginBottom: 8,
        marginTop: 15,
        fontWeight: '500',
    },

    selectBox: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 12,
        overflow: 'hidden',
        height: 52,
        justifyContent: 'center',
    },

    picker: {
        height: 52,
        width: '100%',
    },
    manageCategoriesText: {
        color: '#0066ff',
        fontWeight: '600',
        marginTop: 8,
        alignSelf: 'flex-end',
    },

    amountInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 12,
        paddingHorizontal: 15,
    },

    amountInput: {
        flex: 1,
        fontSize: 18,
        paddingVertical: 15,
    },

    euroSuffix: {
        fontSize: 18,
        color: '#333',
        marginLeft: 8,
    },

    modalActions: {
        marginTop: 35,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    deleteButton: {
        paddingVertical: 14,
        paddingHorizontal: 18,
        borderRadius: 12,
        backgroundColor: '#d9534f',
    },

    deleteButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },

    saveButton: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: '#0066ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
})