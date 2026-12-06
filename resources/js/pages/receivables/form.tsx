import PageContainer from '@/components/PageContainer';
import { ErrorList } from '@/components/ui/error-list';
import AppLayout from '@/layouts/app-layout';
import { Transition } from '@headlessui/react';
import { Head, router, useForm } from '@inertiajs/react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormGroup from '@mui/material/FormGroup';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import NativeSelect from '@mui/material/NativeSelect';
import { SelectChangeEvent, SelectProps } from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { StaticDatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import AutoNumeric from 'autonumeric';
import dayjs, { Dayjs } from 'dayjs';
import { AutoNumericMaterialUIInput } from 'material-ui-autonumeric';
import * as React from 'react';
import { toast } from 'sonner';
import Autocomplete from '@mui/material/Autocomplete';

type ReceivableModel = {
    id: number | null;
    account_id: number;
    due_at: string;
    currency_code: string;
    amount: number;
    title: string;
    customer_id: number;
    category_id: number;
    notes: string;
    recurring_frequency: string;
    recurring_count: number;
};
type IdNameSchema = {
    id: number;
    name: string;
};
type IdNameCurrencyCodeSchema = {
    id: number;
    name: string;
    currency_code: string;
};

export default function ReceivableForm({
    receivable,
    account_list,
    customer_list,
    category_list,
}: {
    receivable: ReceivableModel;
    account_list: IdNameCurrencyCodeSchema[];
    customer_list: IdNameSchema[];
    category_list: IdNameSchema[];
}) {
    const { data, setData, patch, post, errors, processing, recentlySuccessful } = useForm<Required<ReceivableModel>>({
        id: receivable.id || null,
        account_id: receivable.account_id || 0,
        due_at: receivable.due_at || '',
        currency_code: receivable.currency_code || '',
        amount: receivable.amount || 0,
        title: receivable.title || '',
        customer_id: receivable.customer_id || 0,
        category_id: receivable.category_id || 0,
        notes: receivable.notes || '',
        recurring_frequency: receivable.recurring_frequency || 'no',
        recurring_count: receivable.recurring_count || 0,
    });

    const [dueAt, setDueAt] = React.useState<Dayjs | null>(dayjs(data.due_at?.replace('Z', '') || null || null, 'YYYY-MM-DD HH:mm:ss'));
    const [amount, setAmount] = React.useState(AutoNumeric.format(data.amount || '0'));
    const [selectedAccount, setSelectedAccount] = React.useState<IdNameCurrencyCodeSchema | null>(
        account_list.find((x) => x.id == data.account_id) || null,
    );
    const [selectedCategory, setSelectedCategory] = React.useState<IdNameSchema | null>(
        category_list.find((x) => x.id == data.category_id) || null,
    );
    const [selectedCustomer, setSelectedCustomer] = React.useState<IdNameSchema | null>(
        customer_list.find((x) => x.id == data.customer_id) || null,
    );


    const recurring_options = [
        { value: 'no', label: 'No' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly' },
    ];

    const currentAccountCurrency = () => {
        const account = account_list.find((x) => x.id == data.account_id);
        return account?.currency_code || 'USD';
    }

    React.useEffect(() => {
        setData('amount', AutoNumeric.unformat(amount));
    }, [amount]);

    React.useEffect(() => {
        setData('currency_code', currentAccountCurrency());
    }, [data.account_id]);

    React.useEffect(() => {
        setData('due_at', dueAt?.format('YYYY-MM-DD') ?? null);
    }, [dueAt]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (data.id === null) {
            post(route('receivables.create'), {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Record created successfully');
                },
            });
        } else {
            patch(route('receivables.update', data.id), {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Record updated successfully');
                },
            });
        }
    };


    const handleTextFieldChange = React.useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            setData(event.target.name, event.target.value);
        },
        [setData],
    );

    const handleSelectFieldChange = React.useCallback(
        (event: SelectChangeEvent) => {
            setData(event.target.name, event.target.value);
        },
        [setData],
    );

    const handleReset = React.useCallback(() => {
        // if (onReset) {
        //     onReset(formValues);
        // }
    }, []);

    const handleBack = React.useCallback(() => {
        router.get(route('receivables.index'));
    }, []);

    const pageTitle = receivable.id ? 'Edit receivable' : 'Add new receivable';

    return (
        <AppLayout breadcrumbs={[{ title: 'Receivables', path: route('receivables.index') }, { title: pageTitle }]}>
            <Head title={pageTitle} />
            <PageContainer title={pageTitle}>
                <Box component="form" onSubmit={handleSubmit} noValidate autoComplete="off" onReset={handleReset} sx={{ width: '100%' }}>
                    <FormGroup>
                        <Grid container spacing={2} columns={12} sx={{ mb: 2, width: '100%' }}>
                            <Grid size={{ xs: 12, md: 'auto' }}>
                                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={'pt-br'}>
                                    <StaticDatePicker
                                        displayStaticWrapperAs="desktop"
                                        value={dueAt}
                                        onChange={(newValue) => setDueAt(newValue)}
                                        disableHighlightToday={true}
                                        showDaysOutsideCurrentMonth={true}
                                        slotProps={{
                                            actionBar: {
                                                actions: [],
                                            },
                                        }}
                                    />
                                </LocalizationProvider>
                            </Grid>

                            <Grid size={{ xs: 12, md: 'grow' }}>
                                <FormControl error={!!errors.title} variant="standard" fullWidth>
                                    <TextField
                                        value={data.title ?? ''}
                                        autoFocus={true}
                                        onChange={handleTextFieldChange}
                                        name="title"
                                        label="Title"
                                        error={!!errors.title}
                                        helperText={errors.title ?? ' '}
                                        variant="standard"
                                        fullWidth
                                        slotProps={{
                                            inputLabel: {
                                                shrink: true,
                                            },
                                        }}
                                    />
                                </FormControl>

                                <FormControl error={!!errors.account_id} variant="standard" fullWidth>
                                    <InputLabel shrink={true}>Account</InputLabel>
                                    <Autocomplete
                                        options={account_list}
                                        getOptionLabel={(option: IdNameCurrencyCodeSchema) => option.name}
                                        getOptionKey={(option: IdNameCurrencyCodeSchema) => option.id}
                                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                                        value={selectedAccount}
                                        onChange={(event, newValue: IdNameCurrencyCodeSchema | null) => {
                                            setSelectedAccount(newValue);
                                            setData('account_id', newValue?.id ?? 0);
                                        }}
                                        renderInput={(params) => <TextField {...params} label={false} variant="standard" />}
                                    />
                                    <FormHelperText>{errors.account_id ?? ' '}</FormHelperText>
                                </FormControl>

                                <FormControl error={!!errors.amount} variant="standard" fullWidth>
                                    <InputLabel shrink={true}>Amount</InputLabel>
                                    <AutoNumericMaterialUIInput
                                        valueState={{
                                            state: amount,
                                            stateSetter: setAmount,
                                        }}
                                        autoNumericOptions={{
                                            // currencySymbol: currentAccountCurrency(),
                                            outputFormat: 'string',
                                            decimalPlacesRawValue: 2,
                                            emptyInputBehavior: 'zero',
                                            modifyValueOnWheel: false,
                                        }}
                                    />
                                    <FormHelperText>{errors.amount ?? ' '}</FormHelperText>
                                </FormControl>

                                <FormControl error={!!errors.customer_id} variant="standard" fullWidth>
                                    <InputLabel shrink={true}>Customer</InputLabel>
                                    <Autocomplete
                                        options={customer_list}
                                        getOptionLabel={(option: IdNameSchema) => option.name}
                                        getOptionKey={(option: IdNameSchema) => option.id}
                                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                                        value={selectedCustomer}
                                        onChange={(event, newValue: IdNameSchema | null) => {
                                            setSelectedCustomer(newValue);
                                            setData('customer_id', newValue?.id ?? 0);
                                        }}
                                        renderInput={(params) => <TextField {...params} label={false} variant="standard" />}
                                    />
                                    <FormHelperText>{errors.customer_id ?? ' '}</FormHelperText>
                                </FormControl>

                                <FormControl error={!!errors.category_id} variant="standard" fullWidth>
                                    <InputLabel shrink={true}>Category</InputLabel>
                                    <Autocomplete
                                        options={category_list}
                                        getOptionLabel={(option: IdNameSchema) => option.name}
                                        getOptionKey={(option: IdNameSchema) => option.id}
                                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                                        value={selectedCategory}
                                        onChange={(event, newValue: IdNameSchema | null) => {
                                            setSelectedCategory(newValue);
                                            setData('category_id', newValue?.id ?? 0);
                                        }}
                                        renderInput={(params) => <TextField {...params} label={false} variant="standard" />}
                                    />
                                    <FormHelperText>{errors.category_id ?? ' '}</FormHelperText>
                                </FormControl>

                                <FormControl error={!!errors.recurring_frequency} variant="standard" fullWidth>
                                    <InputLabel id="currency_code-label" shrink={true}>
                                        Recurring
                                    </InputLabel>
                                    <NativeSelect
                                        value={data.recurring_frequency ?? ''}
                                        onChange={handleSelectFieldChange as SelectProps['onChange']}
                                        name="recurring_frequency"
                                        fullWidth
                                    >
                                        <option value=""></option>
                                        {recurring_options.map((item) => (
                                            <option key={item.value} value={item.value}>
                                                {item.label}
                                            </option>
                                        ))}
                                    </NativeSelect>
                                    <FormHelperText>{errors.recurring_frequency ?? ' '}</FormHelperText>
                                </FormControl>

                                {data.recurring_frequency && data.recurring_frequency !== 'no' && (
                                    <FormControl error={!!errors.recurring_count} variant="standard" fullWidth>
                                        <TextField
                                            value={data.recurring_count ?? ''}
                                            onChange={handleTextFieldChange}
                                            name="recurring_count"
                                            label="Recurring Count"
                                            type="number"
                                            error={!!errors.recurring_count}
                                            helperText={errors.recurring_count ?? 'O valor zero significa que será recorrência sem prazo'}
                                            variant="standard"
                                            fullWidth
                                            slotProps={{
                                                inputLabel: {
                                                    shrink: true,
                                                },
                                            }}
                                        />
                                    </FormControl>
                                )}

                                <ErrorList errors={errors} />
                            </Grid>
                        </Grid>
                    </FormGroup>

                    <Stack direction="row" spacing={2} justifyContent="space-between">
                        <Button variant="contained" size="large" startIcon={<ArrowBackIcon />} onClick={handleBack}>
                            Back
                        </Button>
                        <Button disabled={processing} type="submit" variant="contained" size="large" loading={processing}>
                            Save
                        </Button>

                        <Transition
                            show={recentlySuccessful}
                            enter="transition ease-in-out"
                            enterFrom="opacity-0"
                            leave="transition ease-in-out"
                            leaveTo="opacity-0"
                        >
                            <p className="text-sm text-neutral-600">Saved</p>
                        </Transition>
                    </Stack>
                </Box>
            </PageContainer>
        </AppLayout>
    );
}
